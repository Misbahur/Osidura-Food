"use client";

import { useEffect } from "react";
import { useCatalog } from "@/lib/store/catalog";
import { useSettings } from "@/lib/store/settings";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { outlet, type Category, type Product } from "@/lib/data/menu";

function parseOpenHours(value: unknown): typeof outlet.openHours {
  if (!Array.isArray(value)) return outlet.openHours;
  const parsed = value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const row = item as { day?: unknown; open?: unknown; close?: unknown };
    if (
      typeof row.day !== "number" ||
      !Number.isInteger(row.day) ||
      row.day < 0 ||
      row.day > 6 ||
      typeof row.open !== "string" ||
      typeof row.close !== "string"
    ) {
      return [];
    }
    return [{ day: row.day, open: row.open, close: row.close }];
  });
  return parsed.length === 7 ? parsed : outlet.openHours;
}

export function StorefrontDataSync() {
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let active = true;
    const load = async () => {
      try {
        const [productsResult, categoriesResult, settingsResult] = await Promise.all([
          supabase.from("products").select("*").order("slug"),
          supabase.from("categories").select("*").order("sort_order"),
          supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
        ]);

        const error = productsResult.error ?? categoriesResult.error ?? settingsResult.error;
        if (error) throw error;
        if (!active) return;

        const products: Product[] = (productsResult.data ?? []).map((row) => ({
          id: row.id,
          slug: row.slug,
          category: row.category_id,
          name: row.name,
          description: row.description,
          price: row.price,
          promoPrice: row.promo_price,
          image: row.image,
          available: row.available,
          tags: row.tags,
        }));
        const categories: Category[] = (categoriesResult.data ?? []).map((row) => ({
          id: row.id,
          name: row.name,
          description: row.description,
          icon: row.icon,
          active: row.active,
        }));
        if (products.length && categories.length) {
          useCatalog.getState().setCatalog(products, categories);
        }

        const settings = settingsResult.data;
        if (settings) {
          useSettings.getState().setSettings({
            name: settings.name,
            tagline: settings.tagline,
            address: settings.address,
            city: settings.city,
            whatsapp: settings.whatsapp,
            instagram: settings.instagram,
            mapsUrl: settings.maps_url,
            openHours: parseOpenHours(settings.open_hours),
          });
        }
      } catch (error) {
        console.error("Could not load Osidura data from Supabase.", error);
        useCatalog.getState().setSyncError(
          error instanceof Error ? error.message : "Supabase data could not be loaded.",
        );
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  return null;
}
