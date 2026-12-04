"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, MessageCircle, Sparkles, Star } from "lucide-react";
import { outlet } from "@/lib/data/menu";
import { usePrefs } from "@/lib/store/prefs";
import { useSettings } from "@/lib/store/settings";
import { useHydrated } from "@/lib/use-hydrated";
import { useT, useLocalized } from "@/lib/use-t";
import type { DictKey } from "@/lib/i18n";

const ChefScene = dynamic(() => import("@/components/three/chef-scene"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-surface-muted">
      <div className="size-8 animate-spin rounded-full border-2 border-border border-t-brand" />
    </div>
  ),
});

const greetingKeys: DictKey[] = [
  "chef.greeting",
  "chef.line1",
  "chef.line2",
  "chef.line3",
  "chef.line4",
  "chef.line5",
];

export function Hero() {
  const t = useT();
  const theme = usePrefs((s) => s.theme);
  const whatsapp = useSettings((s) => s.whatsapp);
  const city = useSettings((s) => s.city);
  const tagline = useSettings((s) => s.tagline);
  const localized = useLocalized();
  const [index, setIndex] = useState(0);
  const [wave, setWave] = useState(0);
  const mounted = useHydrated();

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % greetingKeys.length);
      setWave((w) => w + 1);
    }, 5200);
    return () => window.clearInterval(id);
  }, []);

  const nextGreeting = () => {
    setIndex((i) => (i + 1) % greetingKeys.length);
    setWave((w) => w + 1);
  };

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="container-page grid items-center gap-8 py-10 lg:grid-cols-2 lg:gap-12 lg:py-16">
        <div className="animate-float-in order-2 lg:order-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
            <Sparkles className="size-3.5 text-brand" />
            {t("hero.badge")}
          </span>

          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            {t("hero.title")}
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
            {localized(tagline)}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-strong"
            >
              {t("hero.cta")}
              <ArrowRight className="size-4" />
            </Link>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold transition-colors hover:bg-surface-muted"
            >
              <MessageCircle className="size-4 text-brand" />
              WhatsApp
            </a>
          </div>

          <div className="mt-7 flex items-center gap-5 text-sm">
            <div className="flex items-center gap-1.5">
              <Star className="size-4 fill-accent text-accent" />
              <span className="font-semibold">{outlet.rating}</span>
              <span className="text-muted">
                {t("hero.rating")} · {outlet.ratingCount} {t("hero.reviews")}
              </span>
            </div>
            <span className="h-4 w-px bg-border" />
            <span className="text-muted">{city}</span>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-xl shadow-black/5 sm:aspect-16/11">
            {mounted && <ChefScene dark={theme === "dark"} wave={wave} />}

            <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-center sm:inset-x-5 sm:top-5">
              <div
                key={index}
                className="animate-bubble-pop pointer-events-auto max-w-[92%] rounded-2xl rounded-bl-sm border border-border bg-surface/95 px-4 py-2.5 text-center shadow-lg backdrop-blur"
              >
                <p className="text-sm font-medium leading-snug">{t(greetingKeys[index])}</p>
              </div>
            </div>

            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 sm:inset-x-5 sm:bottom-5">
              <button
                type="button"
                onClick={nextGreeting}
                className="rounded-lg border border-border bg-surface/90 px-2.5 py-1.5 text-[11px] font-medium text-muted backdrop-blur transition-colors hover:text-foreground"
              >
                {t("chef.next")}
              </button>
              <Link
                href="/menu"
                className="rounded-lg bg-brand px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-brand-strong"
              >
                {t("chef.order")}
              </Link>
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted">{t("chef.hint")}</p>
        </div>
      </div>
    </section>
  );
}
