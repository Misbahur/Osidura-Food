"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Hero } from "@/components/hero";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { LocalBusinessJsonLd } from "@/components/structured-data";
import { collections } from "@/lib/data/menu";
import { useCategories, useProducts } from "@/lib/use-products";
import { useFavorites } from "@/lib/store/favorites";
import { useT, useLocalized } from "@/lib/use-t";

export default function HomePage() {
  const t = useT();
  const localized = useLocalized();
  const products = useProducts();
  const categories = useCategories();
  const likeCounts = useFavorites((state) => state.likeCounts);

  const byId = new Map(products.map((p) => [p.id, p]));
  const popular = products.filter((p) => p.available).slice(0, 8);
  const favorites = useMemo(
    () =>
      products
        .filter((product) => (likeCounts[product.id] ?? 0) > 0)
        .sort((a, b) => (likeCounts[b.id] ?? 0) - (likeCounts[a.id] ?? 0))
        .slice(0, 4),
    [products, likeCounts],
  );

  return (
    <>
      <LocalBusinessJsonLd />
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

      <section className="container-page py-8 sm:py-10">
        <SectionHeading
          title={t("section.favorites")}
          description={t("section.favoritesDesc")}
          href="/menu?favorites=1"
          hrefLabel={t("favorites.viewAll")}
        />
        {favorites.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {favorites.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="card-surface px-5 py-8 text-center text-sm text-muted">
            {t("favorites.emptyRanking")}
          </p>
        )}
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
    </>
  );
}
