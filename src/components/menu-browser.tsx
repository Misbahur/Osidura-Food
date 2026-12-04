"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Heart, Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ProductCard } from "@/components/product-card";
import { effectivePrice, type CategoryId } from "@/lib/data/menu";
import { useFavorites } from "@/lib/store/favorites";
import { useCategories, useProducts } from "@/lib/use-products";
import { useT, useLocalized } from "@/lib/use-t";

type SortKey = "default" | "priceAsc" | "priceDesc" | "name";

const sortKeys: { key: SortKey; label: "menu.sort.default" | "menu.sort.priceAsc" | "menu.sort.priceDesc" | "menu.sort.name" }[] = [
  { key: "default", label: "menu.sort.default" },
  { key: "priceAsc", label: "menu.sort.priceAsc" },
  { key: "priceDesc", label: "menu.sort.priceDesc" },
  { key: "name", label: "menu.sort.name" },
];

export function MenuBrowser() {
  const t = useT();
  const localized = useLocalized();
  const products = useProducts();
  const categories = useCategories();
  const likedProductIds = useFavorites((state) => state.likedProductIds);
  const searchParams = useSearchParams();

  const initialCategory = searchParams.get("category") as CategoryId | null;
  const initialFavorites = searchParams.get("favorites") === "1";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">(initialCategory ?? "all");
  const [sort, setSort] = useState<SortKey>("default");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(initialFavorites);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (onlyAvailable && !p.available) return false;
      if (favoritesOnly && !likedProductIds.includes(p.id)) return false;
      if (!q) return true;
      return (
        p.name.id.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.description.id.toLowerCase().includes(q) ||
        p.description.en.toLowerCase().includes(q)
      );
    });

    if (sort === "priceAsc") list = [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    if (sort === "priceDesc") list = [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    if (sort === "name") list = [...list].sort((a, b) => localized(a.name).localeCompare(localized(b.name)));

    return list;
  }, [products, query, category, sort, onlyAvailable, favoritesOnly, likedProductIds, localized]);

  const activeFilters =
    (category !== "all" ? 1 : 0) +
    (onlyAvailable ? 1 : 0) +
    (favoritesOnly ? 1 : 0) +
    (query ? 1 : 0);

  return (
    <div className="container-page py-8">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("menu.title")}
        </h1>
        <p className="mt-1.5 text-sm text-muted">{t("menu.subtitle")}</p>
      </header>

      <div className="sticky top-16 z-20 -mx-4 mb-6 border-b border-border bg-background/90 px-4 pt-3 backdrop-blur md:static md:mx-0 md:mb-6 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("menu.search")}
                className="w-full rounded-xl border border-border bg-surface py-2.5 pl-9 pr-9 text-sm outline-none transition-colors placeholder:text-muted focus:border-brand"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t("common.close")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label={t("menu.sort")}
                className="h-full appearance-none rounded-xl border border-border bg-surface py-2.5 pl-8 pr-7 text-sm outline-none focus:border-brand"
              >
                {sortKeys.map((s) => (
                  <option key={s.key} value={s.key}>
                    {t(s.label)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="no-scrollbar -mx-4 flex items-stretch gap-5 overflow-x-auto border-b border-border px-4 md:mx-0 md:px-0">
            <button
              type="button"
              onClick={() => setFavoritesOnly((value) => !value)}
              aria-pressed={favoritesOnly}
              className={cn(
                "-mb-px inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 pb-2.5 pt-1 text-sm font-medium transition-colors",
                favoritesOnly
                  ? "border-brand text-foreground"
                  : "border-transparent text-muted hover:text-foreground",
              )}
            >
              <Heart className={cn("size-3.5", favoritesOnly && "fill-current text-rose-600")} />
              {t("favorites.filter")}
            </button>
            {[{ id: "all" as const, icon: "", name: null }, ...categories].map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  aria-pressed={active}
                  className={cn(
                    "-mb-px shrink-0 whitespace-nowrap border-b-2 pb-2.5 pt-1 text-sm font-medium transition-colors",
                    active
                      ? "border-brand text-foreground"
                      : "border-transparent text-muted hover:text-foreground",
                  )}
                >
                  {c.name ? (
                    <>
                      <span className="mr-1">{c.icon}</span>
                      {localized(c.name)}
                    </>
                  ) : (
                    t("menu.all")
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between gap-3 text-xs text-muted">
        <span>
          {filtered.length} {t("menu.resultCount")}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOnlyAvailable((v) => !v)}
            aria-pressed={onlyAvailable}
            className={cn(
              "inline-flex items-center gap-1.5 font-semibold transition-colors",
              onlyAvailable ? "text-success" : "text-muted hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "grid size-3.5 place-items-center rounded-[4px] border",
                onlyAvailable ? "border-success bg-success text-white" : "border-border",
              )}
            >
              {onlyAvailable && <Check className="size-2.5" strokeWidth={3} />}
            </span>
            {t("menu.onlyAvailable")}
          </button>
          {activeFilters > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setOnlyAvailable(false);
                setFavoritesOnly(false);
              }}
              className="font-semibold text-brand hover:underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface flex flex-col items-center gap-2 px-6 py-16 text-center">
          <Search className="size-6 text-muted" />
          <p className="text-sm text-muted">
            {favoritesOnly ? t("favorites.empty") : t("menu.empty")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product, i) => (
            <ProductCard key={product.id} product={product} priority={i < 4} />
          ))}
        </div>
      )}
    </div>
  );
}
