import type { Metadata } from "next";
import { ProductDetailLoader } from "@/components/product-detail-loader";
import { productBySlug, products } from "@/lib/data/menu";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/menu/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = productBySlug.get(slug);
  if (!product) return { title: "Menu" };
  return {
    title: product.name.id,
    description: product.description.id,
    openGraph: {
      title: product.name.id,
      description: product.description.id,
      images: [product.image],
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/menu/[slug]">) {
  const { slug } = await params;
  return <ProductDetailLoader slug={slug} />;
}
