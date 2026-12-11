import { ImageResponse } from "next/og";

export const alt = "Osidura Food - Camilan khas Banyuwangi di Surabaya";
export const size = { width: 1200, height: 630 };

export default function Image() {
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
            fontSize: 64,
            fontWeight: 800,
            color: "#d98327",
            textAlign: "center",
            lineHeight: 1.1,
            marginBottom: 24,
          }}
        >
          Osidura Food
        </div>
        <div
          style={{
            fontSize: 32,
            color: "#6b7a70",
            textAlign: "center",
            maxWidth: 900,
          }}
        >
          Jajanan &amp; camilan homemade khas Banyuwangi, dibuat segar setiap hari.
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
