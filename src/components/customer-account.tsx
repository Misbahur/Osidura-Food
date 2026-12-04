"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useT } from "@/lib/use-t";

type AccountMode = "register" | "login";

function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("0")) return `+62${digits.slice(1)}`;
  if (digits.startsWith("62")) return `+${digits}`;
  return `+62${digits}`;
}

function isValidPhone(value: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(value);
}

function userName(session: Session): string {
  const name = session.user.user_metadata.full_name;
  return typeof name === "string" ? name : "";
}

function contactEmail(session: Session): string {
  const email = session.user.user_metadata.contact_email;
  return typeof email === "string" ? email : "";
}

export function CustomerAccount() {
  const t = useT();
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState<AccountMode>("register");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const [ready, setReady] = useState(!isSupabaseConfigured);
  const [pending, setPending] = useState(false);
  const visibleNotice = isSupabaseConfigured
    ? notice
    : { text: t("account.supabaseMissing"), error: true };

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let active = true;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        console.error("Could not load customer session.", error);
        setNotice({ text: t("account.authError"), error: true });
      } else {
        setSession(data.session);
      }
      setReady(true);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setNotice(null);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [t]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    setPending(true);

    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setNotice({ text: t("account.supabaseMissing"), error: true });
        return;
      }

      const normalizedPhone = normalizePhone(phone);
      if (!isValidPhone(normalizedPhone)) {
        setNotice({ text: t("account.phoneInvalid"), error: true });
        return;
      }

      if (mode === "register") {
        if (!fullName.trim()) {
          setNotice({ text: t("account.nameRequired"), error: true });
          return;
        }
        if (password.length < 8) {
          setNotice({ text: t("account.passwordShort"), error: true });
          return;
        }
        if (password !== confirmPassword) {
          setNotice({ text: t("account.passwordMismatch"), error: true });
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          phone: normalizedPhone,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              contact_email: email.trim() || null,
            },
          },
        });
        if (error) {
          console.error("Customer registration failed.", error);
          setNotice({ text: t("account.registerFailed"), error: true });
          return;
        }
        if (!data.user || !data.session) {
          setNotice({ text: t("account.phoneConfirmationRequired"), error: true });
          return;
        }

        setSession(data.session);
        setNotice({ text: t("account.registerSuccess"), error: false });
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        phone: normalizedPhone,
        password,
      });
      if (error || !data.session) {
        if (error) console.error("Customer sign-in failed.", error);
        setNotice({ text: t("account.loginFailed"), error: true });
        return;
      }

      setSession(data.session);
      setNotice({ text: t("account.loginSuccess"), error: false });
    } catch (error) {
      console.error("Customer account request failed.", error);
      setNotice({ text: t("account.authError"), error: true });
    } finally {
      setPending(false);
    }
  };

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setNotice({ text: t("account.supabaseMissing"), error: true });
      return;
    }

    setPending(true);
    setNotice(null);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setSession(null);
      setNotice({ text: t("account.logoutSuccess"), error: false });
    } catch (error) {
      console.error("Customer sign-out failed.", error);
      setNotice({ text: t("account.authError"), error: true });
    } finally {
      setPending(false);
    }
  };

  const isRegistered = Boolean(session && !session.user.is_anonymous);

  return (
    <main className="container-page flex min-h-[65vh] items-center justify-center py-12">
      {!ready ? (
        <div className="size-8 animate-spin rounded-full border-2 border-border border-t-brand" />
      ) : isRegistered &&
        session &&
        session.user.app_metadata.password_reset_required === true ? (
        <ForcedPasswordChange session={session} onSession={setSession} />
      ) : isRegistered && session ? (
        <section className="card-surface w-full max-w-md p-6">
          <h1 className="font-display text-2xl font-semibold">{t("account.profileTitle")}</h1>
          <p className="mt-1 text-sm text-muted">{t("account.profileDesc")}</p>

          <dl className="mt-6 space-y-4 text-sm">
            <div>
              <dt className="text-xs font-semibold text-muted">{t("account.name")}</dt>
              <dd className="mt-1 font-medium">{userName(session) || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">{t("account.phone")}</dt>
              <dd className="mt-1 font-medium">{session.user.phone || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">{t("account.emailOptional")}</dt>
              <dd className="mt-1 font-medium">{contactEmail(session) || "—"}</dd>
            </div>
          </dl>

          <p className="mt-5 rounded-lg bg-surface-muted px-3 py-2 text-xs leading-relaxed text-muted">
            {t("account.unverifiedPhone")}
          </p>

          {visibleNotice && (
            <p role={visibleNotice.error ? "alert" : "status"} className="mt-4 text-sm text-muted">
              {visibleNotice.text}
            </p>
          )}

          <button
            type="button"
            onClick={() => void signOut()}
            disabled={pending}
            className="mt-5 w-full rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-surface-muted disabled:opacity-60"
          >
            {pending ? t("account.working") : t("account.signOut")}
          </button>
        </section>
      ) : (
        <section className="card-surface w-full max-w-md p-6">
          <h1 className="font-display text-2xl font-semibold">
            {mode === "register" ? t("account.registerTitle") : t("account.loginTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {mode === "register" ? t("account.registerDesc") : t("account.loginDesc")}
          </p>

          <div className="mt-5 grid grid-cols-2 rounded-xl bg-surface-muted p-1">
            {(["register", "login"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setMode(item);
                  setNotice(null);
                }}
                aria-pressed={mode === item}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  mode === item ? "bg-surface text-foreground shadow-sm" : "text-muted"
                }`}
              >
                {item === "register" ? t("account.register") : t("account.login")}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-4">
            {mode === "register" && (
              <label className="flex flex-col gap-1.5 text-xs font-semibold">
                {t("account.name")}
                <input
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={80}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
                />
              </label>
            )}

            <label className="mt-3 flex flex-col gap-1.5 text-xs font-semibold">
              {t("account.phone")}
              <input
                type="tel"
                autoComplete="tel"
                required
                inputMode="tel"
                placeholder="0812 3456 7890"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
              />
            </label>

            {mode === "register" && (
              <label className="mt-3 flex flex-col gap-1.5 text-xs font-semibold">
                {t("account.emailOptional")}
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
                />
              </label>
            )}

            <label className="mt-3 flex flex-col gap-1.5 text-xs font-semibold">
              {t("account.password")}
              <input
                type="password"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
              />
            </label>

            {mode === "register" && (
              <label className="mt-3 flex flex-col gap-1.5 text-xs font-semibold">
                {t("account.confirmPassword")}
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
                />
              </label>
            )}

            {visibleNotice && (
              <p
                role={visibleNotice.error ? "alert" : "status"}
                className={`mt-4 text-sm ${visibleNotice.error ? "text-brand" : "text-success"}`}
              >
                {visibleNotice.text}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="mt-5 w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:cursor-wait disabled:opacity-60"
            >
              {pending
                ? t("account.working")
                : mode === "register"
                  ? t("account.registerSubmit")
                  : t("account.loginSubmit")}
            </button>
          </form>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            {mode === "register" ? t("account.phoneUnverifiedNote") : t("account.recoveryNote")}
          </p>
        </section>
      )}
    </main>
  );
}

function ForcedPasswordChange({
  session,
  onSession,
}: {
  session: Session;
  onSession: (session: Session | null) => void;
}) {
  const t = useT();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    if (password.length < 8) {
      setNotice({ text: t("account.passwordShort"), error: true });
      return;
    }
    if (password !== confirmPassword) {
      setNotice({ text: t("account.passwordMismatch"), error: true });
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setNotice({ text: t("account.supabaseMissing"), error: true });
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/account/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        setNotice({ text: t("account.passwordChangeError"), error: true });
        return;
      }

      const { data, error } = await supabase.auth.refreshSession();
      if (error) {
        console.error("Could not refresh customer session after password change.", error);
        const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
        if (signOutError) {
          console.error("Could not clear the customer session after password change.", signOutError);
          setNotice({ text: t("account.passwordChangedReload"), error: false });
          return;
        }
        onSession(null);
        setNotice({ text: t("account.passwordChangedRelogin"), error: false });
        return;
      }

      onSession(data.session);
      setNotice({ text: t("account.passwordChanged"), error: false });
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Required customer password change failed.", error);
      setNotice({ text: t("account.passwordChangeError"), error: true });
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="card-surface w-full max-w-md p-6">
      <h1 className="font-display text-2xl font-semibold">{t("account.passwordResetTitle")}</h1>
      <p className="mt-1 text-sm text-muted">{t("account.passwordResetDesc")}</p>
      <p className="mt-4 text-xs text-muted">
        {session.user.phone || t("account.profileTitle")}
      </p>

      <form onSubmit={submit} className="mt-5">
        <label className="flex flex-col gap-1.5 text-xs font-semibold">
          {t("account.newPassword")}
          <input
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
          />
        </label>

        <label className="mt-3 flex flex-col gap-1.5 text-xs font-semibold">
          {t("account.confirmNewPassword")}
          <input
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-normal outline-none focus:border-brand"
          />
        </label>

        {notice && (
          <p
            role={notice.error ? "alert" : "status"}
            className={`mt-4 text-sm ${notice.error ? "text-brand" : "text-success"}`}
          >
            {notice.text}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-5 w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? t("account.working") : t("account.changePassword")}
        </button>
      </form>
    </section>
  );
}
