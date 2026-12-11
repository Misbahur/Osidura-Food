"use client";

import type { Product } from "@/lib/data/menu";

type JsonLd = Record<string, unknown>;

export function StructuredData({ data }: { data: JsonLd }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }) }}
    />
  );
}

export function LocalBusinessJsonLd() {
  const data: JsonLd = {
    "@type": "LocalBusiness",
    "@id": "https://osidura.com/#business",
    name: "Osidura Food",
    image: ["https://osidura.com/cover.jpg", "https://osidura.com/logo.png"],
    telephone: "+6281997756122",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jl. Klampis Semalang Gg 3 No.3A",
      addressLocality: "Klampis Ngasem, Sukolilo",
      addressRegion: "Kota Surabaya",
      addressCountry: "ID",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -7.2899853416849885,
      longitude: 112.77399066835642,
    },
    url: "https://osidura.com",
    sameAs: ["https://instagram.com/osidura.food"],
    priceRange: "Rp",
    servesCuisine: "Indonesian snack",
    hasMenu: "https://osidura.com/menu",
  };
  return <StructuredData data={data} />;
}

export function ProductJsonLd({ product }: { product: Product }) {
  const data: JsonLd = {
    "@type": "Product",
    "@id": `https://osidura.com/menu/${product.slug}#product`,
    name: product.name.id,
    image: `https://osidura.com${product.image}`,
    description: product.description.id || product.name.id,
    brand: { "@type": "Brand", name: "Osidura Food" },
    category: product.category,
    offers: {
      "@type": "Offer",
      url: `https://osidura.com/menu/${product.slug}`,
      price: String(product.promoPrice ?? product.price),
      priceCurrency: "IDR",
      availability: product.available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Osidura Food",
      },
    },
  };
  return <StructuredData data={data} />;
}

export function BreadcrumbJsonLd({ items }: { items: { name: string; url: string }[] }) {
  const data: JsonLd = {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
  return <StructuredData data={data} />;
}
