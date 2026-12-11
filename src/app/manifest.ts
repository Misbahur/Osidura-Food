import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Osidura Food",
    short_name: "Osidura",
    description:
      "Jajanan & camilan homemade khas Banyuwangi, dibuat segar setiap hari. Siomay ayam premium, tahu walik, cireng, dan minuman.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfaf3",
    theme_color: "#d98327",
    lang: "id",
    categories: ["food", "restaurant", "shopping"],
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/logo.png",
        sizes: "649x330",
        type: "image/png",
      },
    ],
  };
}
