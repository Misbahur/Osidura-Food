"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Moon, ShoppingBag, Sun, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/logo";
import { useHydrated } from "@/lib/use-hydrated";
import { useT } from "@/lib/use-t";
import { usePrefs } from "@/lib/store/prefs";
import { useCart, cartCount } from "@/lib/store/cart";
import { useUi } from "@/lib/store/ui";

const links = [
  { href: "/", key: "nav.home" },
  { href: "/menu", key: "nav.menu" },
  { href: "/account", key: "nav.account" },
  { href: "/ongkir", key: "nav.ongkir" },
] as const;

export function Header() {
  const t = useT();
  const pathname = usePathname();
  const theme = usePrefs((s) => s.theme);
  const toggleTheme = usePrefs((s) => s.toggleTheme);
  const locale = usePrefs((s) => s.locale);
  const setLocale = usePrefs((s) => s.setLocale);
  const lines = useCart((s) => s.lines);
  const openCart = useUi((s) => s.openCart);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mounted = useHydrated();

  const count = mounted ? cartCount(lines) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-3">
        <Link href="/" aria-label="Osidura Food" className="flex items-center">
          <Logo className="h-10 w-20" priority />
        </Link>

        <nav className="ml-3 hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href.split("#")[0]);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-soft text-brand-strong"
                    : "text-muted hover:bg-surface-muted hover:text-foreground",
                )}
              >
                {t(link.key)}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <div className="hidden items-center rounded-lg border border-border p-0.5 sm:flex">
            {(["id", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                aria-pressed={locale === code}
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-semibold uppercase transition-colors",
                  locale === code
                    ? "bg-brand text-white"
                    : "text-muted hover:text-foreground",
                )}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            {mounted && theme === "dark" ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={t("nav.cart")}
            className="relative grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <ShoppingBag className="size-4.5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid min-w-4.5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold leading-4.5 text-white">
                {count}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
            className="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground md:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-surface md:hidden">
          <nav className="container-page flex flex-col py-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface-muted"
              >
                {t(link.key)}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-border px-3 pt-3 pb-1">
              <span className="text-xs font-medium text-muted">Bahasa</span>
              {(["id", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs font-semibold uppercase",
                    locale === code ? "bg-brand text-white" : "bg-surface-muted text-muted",
                  )}
                >
                  {code}
                </button>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
