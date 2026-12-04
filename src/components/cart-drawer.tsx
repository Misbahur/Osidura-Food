"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatIDR } from "@/lib/format";
import { useCart, resolveLines, cartCount } from "@/lib/store/cart";
import { useProductMap } from "@/lib/use-products";
import { useUi } from "@/lib/store/ui";
import { useT, useLocalized } from "@/lib/use-t";

export function CartDrawer() {
  const t = useT();
  const localized = useLocalized();
  const open = useUi((s) => s.cartOpen);
  const closeCart = useUi((s) => s.closeCart);
  const lines = useCart((s) => s.lines);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const productMap = useProductMap();

  const resolved = resolveLines(lines, productMap);
  const total = resolved.reduce((sum, l) => sum + l.lineTotal, 0);
  const count = cartCount(lines);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, closeCart]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 transition-opacity duration-300",
        open ? "opacity-100" : "pointer-events-none opacity-0",
      )}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label={t("common.close")}
        onClick={closeCart}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t("cart.title")}
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="size-4.5 text-brand" />
            <h2 className="font-display text-lg font-semibold">{t("cart.title")}</h2>
            {count > 0 && (
              <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-strong">
                {count} {t("cart.item")}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label={t("common.close")}
            className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-muted hover:text-foreground"
          >
            <X className="size-4.5" />
          </button>
        </header>

        {resolved.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="grid size-14 place-items-center rounded-2xl bg-surface-muted">
              <ShoppingBag className="size-6 text-muted" />
            </div>
            <p className="text-sm text-muted">{t("cart.empty")}</p>
            <Link
              href="/menu"
              onClick={closeCart}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong"
            >
              {t("cart.emptyCta")}
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="flex flex-col gap-4">
                {resolved.map((line) => (
                  <li key={line.productId} className="flex gap-3">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                      <Image
                        src={line.product.image}
                        alt={localized(line.product.name)}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-2 text-sm font-semibold leading-snug">
                          {localized(line.product.name)}
                        </p>
                        <button
                          type="button"
                          onClick={() => remove(line.productId)}
                          aria-label={t("cart.remove")}
                          className="shrink-0 text-muted hover:text-brand"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                      {line.note && (
                        <p className="mt-0.5 line-clamp-1 text-xs italic text-muted">{line.note}</p>
                      )}
                      <div className="mt-auto flex items-center justify-between gap-2 pt-1.5">
                        <div className="flex items-center rounded-lg border border-border">
                          <button
                            type="button"
                            onClick={() => setQuantity(line.productId, line.quantity - 1)}
                            aria-label="-"
                            className="grid size-7 place-items-center text-muted hover:text-foreground"
                          >
                            <Minus className="size-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuantity(line.productId, line.quantity + 1)}
                            aria-label="+"
                            className="grid size-7 place-items-center text-muted hover:text-foreground"
                          >
                            <Plus className="size-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold">{formatIDR(line.lineTotal)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <footer className="border-t border-border px-5 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">{t("cart.subtotal")}</span>
                <span className="font-display text-xl font-semibold">{formatIDR(total)}</span>
              </div>
              <Link
                href="/cart"
                onClick={closeCart}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
              >
                {t("cart.checkout")}
              </Link>
              <p className="mt-2 text-center text-[11px] text-muted">{t("cart.checkoutHint")}</p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
