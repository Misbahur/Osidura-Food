"use client";

import Link from "next/link";
import { AtSign, MapPin, MessageCircle, Clock } from "lucide-react";
import { Logo } from "@/components/logo";
import { useSettings } from "@/lib/store/settings";
import { dayNames } from "@/lib/format";
import { useT, useLocale, useLocalized } from "@/lib/use-t";

export function Footer() {
  const t = useT();
  const locale = useLocale();
  const localized = useLocalized();
  const outlet = useSettings();
  const whatsapp = outlet.whatsapp;
  const instagram = outlet.instagram;
  const waLink = `https://wa.me/${whatsapp}`;

  return (
    <footer id="about" className="mt-20 border-t border-border bg-surface-muted/60">
      <div className="container-page grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center">
            <Logo className="h-11 w-24" />
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            {localized(outlet.tagline)}
          </p>
          <div className="mt-5 flex items-center gap-2">
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
            >
              <MessageCircle className="size-4" />
              {t("footer.order")}
            </a>
            <a
              href={`https://instagram.com/${instagram}`}
              target="_blank"
              rel="noreferrer"
              className="grid size-9 place-items-center rounded-lg border border-border text-muted transition-colors hover:text-foreground"
              aria-label="Instagram"
            >
              <AtSign className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Clock className="size-4 text-brand" />
            {t("section.hours")}
          </h3>
          <ul className="mt-3 space-y-1.5 text-sm text-muted">
            {outlet.openHours.map((h) => (
              <li key={h.day} className="flex justify-between gap-4">
                <span>{dayNames[h.day][locale]}</span>
                <span className="tabular-nums">
                  {h.open}–{h.close}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <MapPin className="size-4 text-brand" />
            {t("section.location")}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">{outlet.address}</p>
          <a
            href={outlet.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-sm font-semibold text-brand hover:underline"
          >
            Google Maps →
          </a>
          <nav className="mt-5 flex flex-col gap-1.5 text-sm">
            <Link href="/menu" className="text-muted hover:text-foreground">
              {t("nav.menu")}
            </Link>
            <Link href="/cart" className="text-muted hover:text-foreground">
              {t("nav.cart")}
            </Link>
            <Link href="/admin" className="text-muted hover:text-foreground">
              {t("nav.admin")}
            </Link>
          </nav>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} {outlet.name}. {t("footer.rights")}
          </p>
          <p>
            {t("footer.madeWith")} <span className="text-brand">♥</span> di {outlet.city}
          </p>
        </div>
      </div>
    </footer>
  );
}
