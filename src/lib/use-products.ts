"use client";

import { useMemo } from "react";
import { useCatalog } from "@/lib/store/catalog";
import type { Product } from "@/lib/data/menu";

export const useProducts = (): Product[] => useCatalog((s) => s.products);

export const useProductMap = (): Map<string, Product> => {
  const products = useProducts();
  return useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
};

export const useAllCategories = () => useCatalog((s) => s.categories);

export const useCategories = () => {
  const categories = useAllCategories();
  return useMemo(
    () => categories.filter((category) => category.active !== false),
    [categories],
  );
};
