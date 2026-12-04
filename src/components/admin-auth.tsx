"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useT } from "@/lib/use-t";

export function AdminLogin() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setPending(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setMessage(t("admin.authNotConfigured"));
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        setMessage(t("admin.authInvalid"));
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminError || !admin) {
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) console.error("Could not clear unauthorized admin session.", signOutError);
        setMessage(adminError ? t("admin.authTryAgain") : t("admin.authForbidden"));
        return;
      }

      window.location.reload();
    } catch (error) {
      console.error("Admin sign-in request failed.", error);
      setMessage(t("admin.authTryAgain"));
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="container-page flex min-h-[65vh] items-center justify-center py-12">
      <form onSubmit={submit} className="card-surface w-full max-w-sm p-6">
        <div className="mb-5 grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand">
          <LockKeyhole className="size-5" />
        </div>
        <h1 className="font-display text-2xl font-semibold">{t("admin.loginTitle")}</h1>
        <p className="mt-1 text-sm text-muted">{t("admin.loginDesc")}</p>

        <label className="mt-5 flex flex-col gap-1.5 text-xs font-semibold">
          {t("admin.email")}
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
          />
        </label>

        <label className="mt-3 flex flex-col gap-1.5 text-xs font-semibold">
          {t("admin.password")}
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
          />
        </label>

        {message && <p role="alert" className="mt-3 text-xs font-medium text-brand">{message}</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-5 w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? t("admin.signingIn") : t("admin.signIn")}
        </button>
      </form>
    </main>
  );
}

export function AdminSetupNotice() {
  const t = useT();
  return (
    <main className="container-page flex min-h-[65vh] items-center justify-center py-12">
      <section className="card-surface w-full max-w-xl p-6">
        <h1 className="font-display text-2xl font-semibold">{t("admin.setupTitle")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t("admin.setupDesc")}</p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted">
          <li>{t("admin.setupStep1")}</li>
          <li>{t("admin.setupStep2")}</li>
          <li>{t("admin.setupStep3")}</li>
        </ol>
      </section>
    </main>
  );
}

export function AdminAccessDenied() {
  const t = useT();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const switchAccount = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setPending(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Could not sign out non-admin account.", error);
        return;
      }
      router.refresh();
    } catch (error) {
      console.error("Non-admin sign-out request failed.", error);
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="container-page flex min-h-[65vh] items-center justify-center py-12">
      <section className="card-surface w-full max-w-md p-6 text-center">
        <h1 className="font-display text-2xl font-semibold">{t("admin.authForbiddenTitle")}</h1>
        <p className="mt-2 text-sm text-muted">{t("admin.authForbidden")}</p>
        <button
          type="button"
          onClick={switchAccount}
          disabled={pending}
          className="mt-4 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-60"
        >
          {t("admin.logout")}
        </button>
      </section>
    </main>
  );
}

export function AdminDatabaseNotice() {
  const t = useT();
  return (
    <main className="container-page flex min-h-[65vh] items-center justify-center py-12">
      <section className="card-surface w-full max-w-xl p-6">
        <h1 className="font-display text-2xl font-semibold">{t("admin.databaseTitle")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t("admin.databaseDesc")}</p>
      </section>
    </main>
  );
}
