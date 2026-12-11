import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/account", "/cart", "/api"],
    },
    sitemap: "https://osidura.com/sitemap.xml",
    host: "https://osidura.com",
  };
}
