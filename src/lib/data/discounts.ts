import type { Product } from "@/lib/data/menu";

export type DiscountScope = "product" | "category" | "all";
export type DiscountType = "percentage" | "amount";

export interface Discount {
  id: string;
  scope: DiscountScope;
  targetId: string | null;
  discountType: DiscountType;
  value: number;
  active: boolean;
}

export function applyDiscounts(products: Product[], discounts: Discount[]): Product[] {
  return products.map((product) => {
    const discount =
      discounts.find(
        (item) => item.active && item.scope === "product" && item.targetId === product.id,
      ) ??
      discounts.find(
        (item) => item.active && item.scope === "category" && item.targetId === product.category,
      ) ??
      discounts.find((item) => item.active && item.scope === "all");

    if (!discount || product.price <= 0) return { ...product, promoPrice: null };

    const amountOff =
      discount.discountType === "percentage"
        ? Math.round((product.price * discount.value) / 100)
        : discount.value;
    const promoPrice = Math.max(0, product.price - amountOff);

    return {
      ...product,
      promoPrice: promoPrice < product.price ? promoPrice : null,
    };
  });
}
