import type { Metadata } from "next";
import { ShippingCalculator } from "@/components/shipping-calculator";

export const metadata: Metadata = {
  title: "Cek Ongkir",
  description:
    "Hitung estimasi ongkos kirim dari Osidura Food berdasarkan jarak dari tautan lokasi Google Maps.",
  openGraph: {
    title: "Cek Ongkir · Osidura Food",
    description:
      "Hitung estimasi ongkos kirim dari Osidura Food berdasarkan jarak dari tautan lokasi Google Maps.",
    type: "website",
  },
};

export default function OngkirPage() {
  return <ShippingCalculator />;
}
