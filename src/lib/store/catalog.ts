"use client";

import { create } from "zustand";
import { categories as baseCategories, products as baseProducts, type Category, type Product } from "@/lib/data/menu";
import { applyDiscounts, type Discount } from "@/lib/data/discounts";

interface CatalogState {
  products: Product[];
  categories: Category[];
  discounts: Discount[];
  syncError: string | null;
  setCatalog: (products: Product[], categories: Category[], discounts: Discount[]) => void;
  setDiscounts: (discounts: Discount[]) => void;
  setSyncError: (message: string | null) => void;
  updateProduct: (product: Product) => void;
  addProduct: (product: Product) => void;
  removeProduct: (id: string) => void;
  updateCategory: (category: Category) => void;
  addCategory: (category: Category) => void;
  removeCategory: (id: string) => void;
}

export const useCatalog = create<CatalogState>((set) => ({
  products: applyDiscounts(baseProducts, []),
  categories: baseCategories,
  discounts: [],
  syncError: null,
  setCatalog: (products, categories, discounts) =>
    set({ products: applyDiscounts(products, discounts), categories, discounts, syncError: null }),
  setDiscounts: (discounts) =>
    set((state) => ({
      products: applyDiscounts(state.products, discounts),
      discounts,
    })),
  setSyncError: (syncError) => set({ syncError }),
  updateProduct: (product) =>
    set((state) => ({
      products: applyDiscounts(
        state.products.map((item) => item.id === product.id ? product : item),
        state.discounts,
      ),
    })),
  addProduct: (product) =>
    set((state) => ({
      products: applyDiscounts([...state.products, product], state.discounts),
    })),
  removeProduct: (id) =>
    set((state) => ({ products: state.products.filter((item) => item.id !== id) })),
  updateCategory: (category) =>
    set((state) => ({
      categories: state.categories.map((item) => item.id === category.id ? category : item),
    })),
  addCategory: (category) => set((state) => ({ categories: [...state.categories, category] })),
  removeCategory: (id) =>
    set((state) => ({ categories: state.categories.filter((item) => item.id !== id) })),
}));
