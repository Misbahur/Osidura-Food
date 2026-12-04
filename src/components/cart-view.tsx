"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatIDR } from "@/lib/format";
import { useCart, resolveLines } from "@/lib/store/cart";
import { useSettings } from "@/lib/store/settings";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useProductMap } from "@/lib/use-products";
import { useT, useLocalized } from "@/lib/use-t";
import type { Session } from "@supabase/supabase-js";

type Method = "delivery" | "pickup";

export function CartView() {
  const t = useT();
  const localized = useLocalized();
  const lines = useCart((s) => s.lines);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const productMap = useProductMap();
  const outlet = useSettings();
  const whatsapp = outlet.whatsapp;

  const [name, setName] = useState("");
  const nameEdited = useRef(false);
  const authUserId = useRef<string | null>(null);
  const [method, setMethod] = useState<Method>("delivery");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let active = true;
    const updateCustomerName = (session: Session | null) => {
      const user = session && !session.user.is_anonymous ? session.user : null;
      const nextUserId = user?.id ?? null;
      const value = user?.user_metadata.full_name;
      const nextName = typeof value === "string" ? value.trim() : "";

      if (nextUserId !== authUserId.current) {
        authUserId.current = nextUserId;
        nameEdited.current = false;
        setName(nextName);
      } else if (!nameEdited.current) {
        setName(nextName);
      }
    };

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        console.error("Could not load customer name for the cart.", error);
        return;
      }
      updateCustomerName(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) updateCustomerName(session);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const resolved = useMemo(() => resolveLines(lines, productMap), [lines, productMap]);
  const total = resolved.reduce((sum, l) => sum + l.lineTotal, 0);

  const buildMessage = () => {
    const rows = resolved.map(
      (l) =>
        `• ${localized(l.product.name)} x${l.quantity} — ${formatIDR(l.lineTotal)}${
          l.note ? ` (${l.note})` : ""
        }`,
    );
    const parts = [
      `Halo ${outlet.name}, saya mau pesan:`,
      "",
      ...rows,
      "",
      `Total: ${formatIDR(total)}`,
      "",
      `Nama: ${name}`,
      `Metode: ${method === "delivery" ? "Diantar" : "Ambil sendiri"}`,
    ];
    if (method === "delivery") parts.push(`Alamat: ${address}`);
    if (note.trim()) parts.push(`Catatan: ${note.trim()}`);
    return parts.join("\n");
  };

  const handleCheckout = () => {
    if (!name.trim() || (method === "delivery" && !address.trim())) {
      setError(t("cart.form.required"));
      return;
    }
    setError("");
    const url = `https://wa.me/${whatsapp}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (resolved.length === 0) {
    return (
      <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
        <div className="grid size-16 place-items-center rounded-2xl bg-surface-muted">
          <ShoppingBag className="size-7 text-muted" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-semibold">{t("cart.title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("cart.empty")}</p>
        </div>
        <Link
          href="/menu"
          className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong"
        >
          {t("cart.emptyCta")}
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">{t("cart.title")}</h1>
          <p className="mt-1 text-sm text-muted">
            {resolved.length} {t("cart.item")}
          </p>
        </div>
        <button
          type="button"
          onClick={clear}
          className="text-xs font-semibold text-muted hover:text-brand"
        >
          {t("cart.clear")}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="flex flex-col gap-3 lg:col-span-3">
          <ul className="flex flex-col gap-3">
            {resolved.map((line) => (
              <li key={line.productId} className="card-surface flex gap-3 p-3">
                <Link
                  href={`/menu/${line.product.slug}`}
                  className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-surface-muted"
                >
                  <Image
                    src={line.product.image}
                    alt={localized(line.product.name)}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/menu/${line.product.slug}`}
                      className="line-clamp-2 text-sm font-semibold leading-snug hover:text-brand"
                    >
                      {localized(line.product.name)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(line.productId)}
                      aria-label={t("cart.remove")}
                      className="shrink-0 text-muted hover:text-brand"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">{formatIDR(line.unitPrice)}</p>
                  {line.note && <p className="mt-0.5 text-xs italic text-muted">{line.note}</p>}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <div className="flex items-center rounded-lg border border-border">
                      <button
                        type="button"
                        onClick={() => setQuantity(line.productId, line.quantity - 1)}
                        aria-label="-"
                        className="grid size-8 place-items-center text-muted hover:text-foreground"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(line.productId, line.quantity + 1)}
                        aria-label="+"
                        className="grid size-8 place-items-center text-muted hover:text-foreground"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold">{formatIDR(line.lineTotal)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <Link
            href="/menu"
            className="text-sm font-semibold text-brand hover:underline"
          >
            ← {t("cart.continue")}
          </Link>
        </div>

        <div className="lg:col-span-2">
          <div className="card-surface sticky top-20 flex flex-col gap-4 p-5">
            <h2 className="font-display text-lg font-semibold">{t("cart.form.title")}</h2>

            <div>
              <label htmlFor="name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
                {t("cart.form.name")}
              </label>
              <input
                id="name"
                value={name}
                onChange={(e) => {
                  nameEdited.current = true;
                  setName(e.target.value);
                }}
                autoComplete="name"
                placeholder={t("cart.form.namePlaceholder")}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
                {t("cart.form.method")}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(["delivery", "pickup"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-sm font-semibold transition-colors",
                      method === m
                        ? "border-brand bg-brand-soft text-brand-strong"
                        : "border-border bg-surface text-muted hover:text-foreground",
                    )}
                  >
                    {m === "delivery" ? t("cart.form.delivery") : t("cart.form.pickup")}
                  </button>
                ))}
              </div>
            </div>

            {method === "delivery" && (
              <div>
                <label htmlFor="address" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
                  {t("cart.form.address")}
                </label>
                <textarea
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  placeholder={t("cart.form.addressPlaceholder")}
                  className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
                />
              </div>
            )}

            <div>
              <label htmlFor="order-note" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
                {t("cart.form.note")}
              </label>
              <textarea
                id="order-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder={t("cart.form.notePlaceholder")}
                className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand"
              />
            </div>

            <div className="border-t border-border pt-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">{t("cart.subtotal")}</span>
                <span className="font-semibold">{formatIDR(total)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-sm font-semibold">{t("cart.total")}</span>
                <span className="font-display text-xl font-semibold">{formatIDR(total)}</span>
              </div>
            </div>

            {error && <p className="text-xs font-medium text-brand">{error}</p>}

            <button
              type="button"
              onClick={handleCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
            >
              {t("cart.checkout")}
            </button>
            <p className="text-center text-[11px] leading-relaxed text-muted">
              {t("cart.checkoutHint")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
