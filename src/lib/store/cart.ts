"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { effectivePrice, type Product } from "@/lib/data/menu";

export interface CartLine {
  productId: string;
  quantity: number;
  note?: string;
}

interface CartState {
  lines: CartLine[];
  add: (productId: string, quantity?: number, note?: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (productId, quantity = 1, note) =>
        set((state) => {
          const existing = state.lines.find((l) => l.productId === productId);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.productId === productId
                  ? { ...l, quantity: l.quantity + quantity, note: note ?? l.note }
                  : l,
              ),
            };
          }
          return { lines: [...state.lines, { productId, quantity, note }] };
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          lines:
            quantity <= 0
              ? state.lines.filter((l) => l.productId !== productId)
              : state.lines.map((l) => (l.productId === productId ? { ...l, quantity } : l)),
        })),
      remove: (productId) =>
        set((state) => ({ lines: state.lines.filter((l) => l.productId !== productId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "osidura-cart" },
  ),
);

export interface ResolvedLine extends CartLine {
  product: Product;
  unitPrice: number;
  lineTotal: number;
}

export const resolveLines = (
  lines: CartLine[],
  productMap: Map<string, Product>,
): ResolvedLine[] =>
  lines.flatMap((line) => {
    const product = productMap.get(line.productId);
    if (!product) return [];
    const unitPrice = effectivePrice(product);
    return [{ ...line, product, unitPrice, lineTotal: unitPrice * line.quantity }];
  });

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.quantity, 0);
