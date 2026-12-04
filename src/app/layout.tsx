import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartDrawer } from "@/components/cart-drawer";
import { ThemeSync } from "@/components/theme-sync";
import { StorefrontDataSync } from "@/components/storefront-data-sync";
import { FavoriteDataSync } from "@/components/favorite-data-sync";
import { outlet } from "@/lib/data/menu";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "WONK"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: `${outlet.name} — Camilan khas Banyuwangi di Surabaya`,
    template: `%s · ${outlet.name}`,
  },
  description: outlet.tagline.id,
  openGraph: {
    title: outlet.name,
    description: outlet.tagline.id,
    images: ["/logo.png"],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf3" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1714" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${jakarta.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head>
        {/* Applies the saved theme before first paint to avoid a light/dark flash.
            React 19 logs a dev-only warning for inline scripts in the RSC tree; it does not
            appear in production builds and the script still runs correctly. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var raw=localStorage.getItem("osidura-prefs");var theme=raw?JSON.parse(raw).state.theme:null;if(!theme){theme=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}if(theme==="dark"){document.documentElement.classList.add("dark");}document.documentElement.style.colorScheme=theme;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <ThemeSync />
        <StorefrontDataSync />
        <FavoriteDataSync />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
      </body>
    </html>
  );
}
