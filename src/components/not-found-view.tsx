"use client";

import Link from "next/link";
import { Home, UtensilsCrossed } from "lucide-react";
import { useT } from "@/lib/use-t";

export function NotFoundView() {
  const t = useT();

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="font-display text-7xl font-semibold text-brand">404</p>
      <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
        {t("notFound.title")}
      </h1>
      <p className="mt-2 text-sm text-muted">{t("notFound.desc")}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <Home className="size-4" />
          {t("notFound.home")}
        </Link>
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold transition hover:bg-surface-2"
        >
          <UtensilsCrossed className="size-4" />
          {t("notFound.menu")}
        </Link>
      </div>
    </div>
  );
}
