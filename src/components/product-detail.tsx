"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { FavoriteButton } from "@/components/favorite-button";
import { formatIDR } from "@/lib/format";
import { discountPercent, hasPromo, type Product } from "@/lib/data/menu";
import { ProductCard } from "@/components/product-card";
import { useCart } from "@/lib/store/cart";
import { useUi } from "@/lib/store/ui";
import { useT, useLocalized } from "@/lib/use-t";
import { BreadcrumbJsonLd, ProductJsonLd } from "@/components/structured-data";

interface Props {
  product: Product;
  related: Product[];
}

export function ProductDetail({ product, related }: Props) {
  const t = useT();
  const localized = useLocalized();
  const add = useCart((s) => s.add);
  const openCart = useUi((s) => s.openCart);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [added, setAdded] = useState(false);

  const promo = hasPromo(product);
  const unitPrice = promo ? (product.promoPrice as number) : product.price;
  const soldOut = !product.available;

  const handleAdd = () => {
    if (soldOut) return;
    add(product.id, quantity, note.trim() || undefined);
    setAdded(true);
    openCart();
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="container-page py-6">
      <ProductJsonLd product={product} />
      <BreadcrumbJsonLd
        items={[
          { name: t("nav.home"), url: "/" },
          { name: t("nav.menu"), url: "/menu" },
          { name: localized(product.name), url: `/menu/${product.slug}` },
        ]}
      />
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted">
        <Link
          href="/"
          className="hover:text-foreground transition-colors"
        >
          {t("nav.home")}
        </Link>
        <span>/</span>
        <Link
          href="/menu"
          className="hover:text-foreground transition-colors"
        >
          {t("nav.menu")}
        </Link>
        <span>/</span>
        <span className="text-foreground">{localized(product.name)}</span>
      </nav>
      <Link
        href="/menu"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t("product.back")}
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-border bg-surface-muted">
          <Image
            src={product.image}
            alt={localized(product.name)}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {promo && (
            <span className="absolute left-3 top-3 rounded-md bg-brand px-2 py-1 text-xs font-bold uppercase tracking-wide text-white">
              -{discountPercent(product)}%
            </span>
          )}
          {soldOut && (
            <span className="absolute left-3 top-3 rounded-md bg-foreground/85 px-2 py-1 text-xs font-bold uppercase tracking-wide text-background">
              {t("product.soldOut")}
            </span>
          )}
          <div className="absolute right-3 top-3">
            <FavoriteButton productId={product.id} />
          </div>
        </div>

        <div className="flex flex-col">
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {localized(product.name)}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="font-display text-2xl font-semibold">{formatIDR(unitPrice)}</span>
            {promo && (
              <>
                <span className="text-sm text-muted line-through">{formatIDR(product.price)}</span>
                <span className="rounded-md bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-strong">
                  {t("product.save")} {formatIDR(product.price - unitPrice)}
                </span>
              </>
            )}
          </div>

          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted">
            {localized(product.description)}
          </p>

          <div className="mt-6 flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
                {t("product.quantity")}
              </label>
              <div className="inline-flex items-center rounded-xl border border-border bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="-"
                  className="grid size-10 place-items-center text-muted hover:text-foreground"
                >
                  <Minus className="size-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="+"
                  className="grid size-10 place-items-center text-muted hover:text-foreground"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="note"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
              >
                {t("product.note")}
              </label>
              <textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder={t("product.notePlaceholder")}
                className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted focus:border-brand"
              />
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={soldOut}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-colors",
                soldOut
                  ? "cursor-not-allowed bg-surface-muted text-muted"
                  : added
                    ? "bg-success text-white"
                    : "bg-brand text-white hover:bg-brand-strong",
              )}
            >
              {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
              {soldOut
                ? t("product.soldOut")
                : added
                  ? t("product.added")
                  : `${t("product.addToCart")} · ${formatIDR(unitPrice * quantity)}`}
            </button>
          </div>

          <div className="mt-6 flex items-center gap-1.5 text-xs text-muted">
            <Star className="size-3.5 fill-accent text-accent" />
            {t("product.promo")} · {t("cart.checkoutHint")}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 font-display text-2xl font-semibold tracking-tight">
            {t("product.related")}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
