import { ImageResponse } from "next/og";
import { productBySlug } from "@/lib/data/menu";

export const size = { width: 1200, height: 630 };

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = productBySlug.get(slug);

  const name = product?.name.id ?? "Menu Osidura";
  const price = product ? `Rp ${new Intl.NumberFormat("id-ID").format(product.price)}` : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          background: "#fbfaf3",
          color: "#17211c",
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 40,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            fontSize: 56,
            fontWeight: 800,
            color: "#d98327",
            textAlign: "center",
            lineHeight: 1.1,
            marginBottom: 16,
          }}
        >
          {name}
        </div>
        {price && (
          <div
            style={{
              fontSize: 32,
              color: "#6b7a70",
              textAlign: "center",
            }}
          >
            {price}
          </div>
        )}
      </div>
    ),
    {
      ...size,
    }
  );
}
