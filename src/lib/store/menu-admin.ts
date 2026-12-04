"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/data/menu";

export type ProductOverride = Partial<
  Pick<Product, "price" | "promoPrice" | "available" | "name" | "description">
>;

interface MenuAdminState {
  overrides: Record<string, ProductOverride>;
  setOverride: (id: string, patch: ProductOverride) => void;
  resetProduct: (id: string) => void;
  resetAll: () => void;
  replaceAll: (overrides: Record<string, ProductOverride>) => void;
}

export const useMenuAdmin = create<MenuAdminState>()(
  persist(
    (set) => ({
      overrides: {},
      setOverride: (id, patch) =>
        set((state) => ({
          overrides: { ...state.overrides, [id]: { ...state.overrides[id], ...patch } },
        })),
      resetProduct: (id) =>
        set((state) => {
          const next = { ...state.overrides };
          delete next[id];
          return { overrides: next };
        }),
      resetAll: () => set({ overrides: {} }),
      replaceAll: (overrides) => set({ overrides }),
    }),
    { name: "osidura-menu-overrides" },
  ),
);

export const applyOverride = (product: Product, override?: ProductOverride): Product =>
  override ? { ...product, ...override } : product;
