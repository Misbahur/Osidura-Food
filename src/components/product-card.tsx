"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { FavoriteButton } from "@/components/favorite-button";
import { formatIDR } from "@/lib/format";
import { discountPercent, hasPromo, type Product } from "@/lib/data/menu";
import { useCart } from "@/lib/store/cart";
import { useT, useLocalized } from "@/lib/use-t";

interface Props {
  product: Product;
  priority?: boolean;
  compact?: boolean;
}

export function ProductCard({ product, priority, compact }: Props) {
  const t = useT();
  const localized = useLocalized();
  const add = useCart((s) => s.add);
  const [justAdded, setJustAdded] = useState(false);

  const promo = hasPromo(product);
  const soldOut = !product.available;

  const handleAdd = () => {
    if (soldOut) return;
    add(product.id, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className={cn(
        "group card-surface flex flex-col overflow-hidden transition-shadow hover:shadow-lg hover:shadow-black/5",
        soldOut && "opacity-70",
      )}
    >
      <div className="relative aspect-4/3 overflow-hidden bg-surface-muted">
        <Link href={`/menu/${product.slug}`} className="absolute inset-0 block">
          <Image
            src={product.image}
            alt={localized(product.name)}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {promo && (
              <span className="rounded-md bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                -{discountPercent(product)}%
              </span>
            )}
            {soldOut && (
              <span className="rounded-md bg-foreground/80 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-background">
                {t("product.soldOut")}
              </span>
            )}
          </div>
        </Link>
        <div className="absolute right-2 top-2">
          <FavoriteButton productId={product.id} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <Link href={`/menu/${product.slug}`} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-brand">
          {localized(product.name)}
        </Link>
        {!compact && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted">
            {localized(product.description)}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-bold text-foreground">
              {formatIDR(promo ? (product.promoPrice as number) : product.price)}
            </span>
            {promo && (
              <span className="text-[11px] text-muted line-through">{formatIDR(product.price)}</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            aria-label={t("product.add")}
            className={cn(
              "grid size-8 shrink-0 place-items-center rounded-lg transition-colors",
              soldOut
                ? "cursor-not-allowed bg-surface-muted text-muted"
                : justAdded
                  ? "bg-success text-white"
                  : "bg-brand text-white hover:bg-brand-strong",
            )}
          >
            {justAdded ? <Check className="size-4" /> : <Plus className="size-4" />}
          </button>
        </div>
      </div>
    </article>
  );
}
