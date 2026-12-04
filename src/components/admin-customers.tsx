"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useLocale, useT } from "@/lib/use-t";

type CustomerProfile = {
  user_id: string;
  full_name: string;
  phone: string;
  created_at: string;
};

function getTemporaryPassword(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("temporaryPassword" in value)) {
    return null;
  }
  return typeof value.temporaryPassword === "string" ? value.temporaryPassword : null;
}

export function AdminCustomers() {
  const t = useT();
  const locale = useLocale();
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [delivery, setDelivery] = useState<{ email: string; password: string } | null>(null);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);

  useEffect(() => {
    let active = true;

    const loadCustomers = async () => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        if (active) {
          setNotice({ text: t("account.supabaseMissing"), error: true });
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("customer_profiles")
        .select("user_id, full_name, phone, created_at")
        .order("full_name", { ascending: true })
        .limit(500);

      if (!active) return;
      if (error) {
        console.error("Could not load customer profiles.", error);
        setNotice({ text: t("admin.customersLoadError"), error: true });
      } else {
        setCustomers(data);
      }
      setLoading(false);
    };

    void loadCustomers();
    return () => {
      active = false;
    };
  }, [t]);

  const visibleCustomers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return customers;
    return customers.filter((customer) =>
      `${customer.full_name} ${customer.phone}`.toLocaleLowerCase().includes(query),
    );
  }, [customers, search]);

  const resetPassword = async () => {
    const customer = selectedCustomer;
    const email = recipientEmail.trim();
    if (!customer) return;
    if (
      !window.confirm(
        `${t("admin.customerResetConfirm")}\n\n${customer.full_name}\n${email}`,
      )
    ) {
      return;
    }

    setPendingUserId(customer.user_id);
    setDelivery(null);
    setNotice(null);
    try {
      const response = await fetch(
        `/api/admin/customers/${encodeURIComponent(customer.user_id)}/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        },
      );
      const result: unknown = await response.json();
      const password = getTemporaryPassword(result);

      if (!response.ok || !password) {
        setNotice({ text: t("admin.customerResetError"), error: true });
        return;
      }

      setDelivery({ email, password });
      setSelectedCustomer(null);
      setRecipientEmail("");
      setNotice({ text: t("admin.customerResetSuccess"), error: false });
    } catch (error) {
      console.error("Customer password reset request failed.", error);
      setNotice({ text: t("admin.customerResetError"), error: true });
    } finally {
      setPendingUserId(null);
    }
  };

  const copyEmailDraft = async () => {
    if (!delivery) return;
    const subject = t("admin.customerEmailSubject");
    const body = [
      t("admin.customerEmailGreeting"),
      "",
      t("admin.customerEmailBody"),
      "",
      `${t("admin.temporaryPassword")}: ${delivery.password}`,
      "",
      t("admin.customerEmailInstructions"),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(
        `${t("admin.customerEmailSubjectLabel")}: ${subject}\n\n${body}`,
      );
      setNotice({ text: t("admin.customerEmailCopied"), error: false });
    } catch (error) {
      console.error("Could not copy the password reset email draft.", error);
      setNotice({ text: t("admin.customerEmailCopyError"), error: true });
    }
  };

  return (
    <section className="card-surface p-5 sm:p-6">
      <div>
        <h2 className="font-display text-xl font-semibold">{t("admin.customersTitle")}</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">{t("admin.customersDesc")}</p>
      </div>

      {notice && (
        <p
          role={notice.error ? "alert" : "status"}
          className={`mt-4 rounded-xl border px-3 py-2.5 text-sm ${
            notice.error
              ? "border-brand/30 bg-brand-soft text-brand"
              : "border-success/30 bg-success/10 text-success"
          }`}
        >
          {notice.text}
        </p>
      )}

      {delivery && (
        <div className="mt-4 rounded-xl border border-brand/30 bg-brand-soft p-4">
          <p className="text-sm font-semibold text-foreground">
            {t("admin.customerEmailRecipient")}: {delivery.email}
          </p>
          <p className="mt-2 text-xs text-muted">
            {t("admin.customerEmailSubjectLabel")}: {t("admin.customerEmailSubject")}
          </p>
          <p className="mt-3 text-sm font-semibold text-foreground">{t("admin.temporaryPassword")}</p>
          <code className="mt-2 block select-all break-all rounded-lg bg-surface px-3 py-2 font-mono text-base text-foreground">
            {delivery.password}
          </code>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {t("admin.temporaryPasswordWarning")}
          </p>
          <button
            type="button"
            onClick={() => void copyEmailDraft()}
            className="mt-3 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold hover:bg-surface-muted"
          >
            {t("admin.customerCopyEmail")}
          </button>
        </div>
      )}

      {selectedCustomer && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void resetPassword();
          }}
          className="mt-5 max-w-md rounded-xl border border-border bg-surface-muted p-4"
        >
          <p className="text-sm font-semibold">{selectedCustomer.full_name}</p>
          <p className="mt-0.5 text-xs text-muted">{selectedCustomer.phone}</p>
          <p className="mt-3 text-xs leading-relaxed text-muted">{t("admin.customerEmailDesc")}</p>
          <label className="mt-3 flex flex-col gap-1.5 text-xs font-semibold">
            {t("admin.customerEmailRecipient")}
            <input
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={recipientEmail}
              onChange={(event) => setRecipientEmail(event.target.value)}
              className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
            />
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pendingUserId !== null}
              className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:cursor-wait disabled:opacity-60"
            >
              {pendingUserId ? t("account.working") : t("admin.customerReset")}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCustomer(null);
                setRecipientEmail("");
              }}
              disabled={pendingUserId !== null}
              className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-surface disabled:opacity-60"
            >
              {t("admin.customerCancel")}
            </button>
          </div>
        </form>
      )}

      <label className="mt-5 flex max-w-md flex-col gap-1.5 text-xs font-semibold">
        {t("admin.customerSearch")}
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
        />
      </label>

      {loading ? (
        <p className="mt-5 text-sm text-muted">{t("admin.customersLoading")}</p>
      ) : visibleCustomers.length === 0 ? (
        <p className="mt-5 text-sm text-muted">{t("admin.customersEmpty")}</p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted">
                <th scope="col" className="px-3 py-2 font-semibold">{t("account.name")}</th>
                <th scope="col" className="px-3 py-2 font-semibold">{t("account.phone")}</th>
                <th scope="col" className="px-3 py-2 font-semibold">{t("admin.customerRegisteredAt")}</th>
                <th scope="col" className="px-3 py-2 font-semibold">{t("admin.customerActions")}</th>
              </tr>
            </thead>
            <tbody>
              {visibleCustomers.map((customer) => (
                <tr key={customer.user_id} className="border-b border-border last:border-0">
                  <td className="px-3 py-3 font-medium">{customer.full_name}</td>
                  <td className="px-3 py-3">{customer.phone}</td>
                  <td className="px-3 py-3 text-muted">
                    {new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en", {
                      dateStyle: "medium",
                    }).format(new Date(customer.created_at))}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(customer);
                        setRecipientEmail("");
                        setDelivery(null);
                        setNotice(null);
                      }}
                      disabled={pendingUserId !== null}
                      className="rounded-lg bg-brand px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong disabled:cursor-wait disabled:opacity-60"
                    >
                      {t("admin.customerReset")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
