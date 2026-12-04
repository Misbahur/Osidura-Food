"use client";

import { create } from "zustand";
import { outlet, type Outlet } from "@/lib/data/menu";

export type SiteSettings = Pick<
  Outlet,
  "name" | "tagline" | "address" | "city" | "whatsapp" | "instagram" | "mapsUrl" | "openHours"
>;

interface SettingsState extends SiteSettings {
  setSettings: (patch: Partial<SiteSettings>) => void;
  resetContact: () => void;
}

/** Digits only, so "+62 819-9775-6122" and "0819..." both work in wa.me links. */
export const normalizeWhatsapp = (raw: string): string => {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
};

/** Accepts "@user", "user" or a full instagram.com URL. */
export const normalizeInstagram = (raw: string): string =>
  raw
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/+$/, "");

export const useSettings = create<SettingsState>()((set) => ({
  name: outlet.name,
  tagline: outlet.tagline,
  address: outlet.address,
  city: outlet.city,
  whatsapp: outlet.whatsapp,
  instagram: outlet.instagram,
  mapsUrl: outlet.mapsUrl,
  openHours: outlet.openHours,
  setSettings: (patch) => set(patch),
  resetContact: () => set({ whatsapp: outlet.whatsapp, instagram: outlet.instagram }),
}));
