"use client";

import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { Hero } from "@/components/hero";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { collections } from "@/lib/data/menu";
import { dayNames } from "@/lib/format";
import { useCategories, useProducts } from "@/lib/use-products";
import { useSettings } from "@/lib/store/settings";
import { useT, useLocalized, useLocale } from "@/lib/use-t";

export default function HomePage() {
  const t = useT();
  const localized = useLocalized();
  const locale = useLocale();
  const products = useProducts();
  const categories = useCategories();
  const outlet = useSettings();

  const byId = new Map(products.map((p) => [p.id, p]));
  const popular = products.filter((p) => p.available).slice(0, 8);
  const today = new Date().getDay();
  const todayHours = outlet.openHours.find((h) => h.day === today);

  return (
    <>
      <Hero />

      <section className="container-page py-12">
        <SectionHeading
          title={t("section.categories")}
          description={t("section.categoriesDesc")}
          href="/menu"
          hrefLabel={t("nav.menu")}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
            const count = products.filter((p) => p.category === category.id).length;
            return (
              <Link
                key={category.id}
                href={`/menu?category=${category.id}`}
                className="card-surface group flex flex-col items-center gap-2 p-4 text-center transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
              >
                <span className="text-2xl transition-transform group-hover:scale-110">
                  {category.icon}
                </span>
                <span className="text-sm font-semibold leading-tight">
                  {localized(category.name)}
                </span>
                <span className="text-[11px] text-muted">
                  {count} {t("cart.item")}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {collections.map((collection) => {
        const items = collection.itemIds
          .map((id) => byId.get(id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p));
        if (items.length === 0) return null;

        return (
          <section key={collection.id} className="container-page py-6">
            <SectionHeading
              title={localized(collection.name)}
              description={localized(collection.description)}
              href="/menu"
              hrefLabel={t("nav.menu")}
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        );
      })}

      <section className="container-page py-6">
        <SectionHeading
          title={t("section.popular")}
          description={t("section.popularDesc")}
          href="/menu"
          hrefLabel={t("nav.menu")}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {popular.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section id="about" className="container-page scroll-mt-20 py-12">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="card-surface p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Clock className="size-4 text-brand" />
              {t("section.hours")}
            </h3>
            <p className="mt-2 text-sm text-muted">
              {t("common.today")}: {dayNames[today][locale]} ·{" "}
              <span className="font-semibold text-foreground">
                {todayHours ? `${todayHours.open}–${todayHours.close}` : "—"}
              </span>
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted">
              {outlet.openHours.map((h) => (
                <li key={h.day} className="flex justify-between gap-2">
                  <span>{dayNames[h.day][locale]}</span>
                  <span className="tabular-nums">
                    {h.open}–{h.close}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card-surface p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <MapPin className="size-4 text-brand" />
              {t("section.location")}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{outlet.address}</p>
            <a
              href={outlet.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
            >
              Google Maps
              <ArrowRight className="size-3.5" />
            </a>
          </div>
        </div>

        <div className="card-surface mt-3 p-6">
          <h2 className="font-display text-xl font-semibold">{t("section.about")}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            {t("section.aboutDesc")}
          </p>
        </div>
      </section>
    </>
  );
}
