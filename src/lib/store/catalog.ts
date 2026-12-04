"use client";

import { create } from "zustand";
import { categories as baseCategories, products as baseProducts, type Category, type Product } from "@/lib/data/menu";

interface CatalogState {
  products: Product[];
  categories: Category[];
  syncError: string | null;
  setCatalog: (products: Product[], categories: Category[]) => void;
  setSyncError: (message: string | null) => void;
  updateProduct: (product: Product) => void;
  addProduct: (product: Product) => void;
  updateCategory: (category: Category) => void;
  addCategory: (category: Category) => void;
  removeCategory: (id: string) => void;
}

export const useCatalog = create<CatalogState>((set) => ({
  products: baseProducts,
  categories: baseCategories,
  syncError: null,
  setCatalog: (products, categories) => set({ products, categories, syncError: null }),
  setSyncError: (syncError) => set({ syncError }),
  updateProduct: (product) =>
    set((state) => ({
      products: state.products.map((item) => item.id === product.id ? product : item),
    })),
  addProduct: (product) => set((state) => ({ products: [...state.products, product] })),
  updateCategory: (category) =>
    set((state) => ({
      categories: state.categories.map((item) => item.id === category.id ? category : item),
    })),
  addCategory: (category) => set((state) => ({ categories: [...state.categories, category] })),
  removeCategory: (id) =>
    set((state) => ({ categories: state.categories.filter((item) => item.id !== id) })),
}));
