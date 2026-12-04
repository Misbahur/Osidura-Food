"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ProductDetail } from "@/components/product-detail";
import { useProducts } from "@/lib/use-products";
import { useT } from "@/lib/use-t";

export function ProductDetailLoader({ slug }: { slug: string }) {
  const t = useT();
  const products = useProducts();

  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);
  const related = useMemo(
    () =>
      product
        ? products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)
        : [],
    [products, product],
  );

  if (!product) {
    return (
      <div className="container-page flex flex-col items-center gap-3 py-24 text-center">
        <p className="text-sm text-muted">{t("product.notFound")}</p>
        <Link
          href="/menu"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong"
        >
          {t("product.back")}
        </Link>
      </div>
    );
  }

  return <ProductDetail product={product} related={related} />;
}
