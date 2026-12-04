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
        const [productsResult, categoriesResult, settingsResult, discountsResult] = await Promise.all([
          supabase.from("products").select("*").order("slug"),
          supabase.from("categories").select("*").order("sort_order"),
          supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
          supabase.from("discounts").select("*"),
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
          promoPrice: null,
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
        const discounts = (discountsResult.data ?? []).map((row) => ({
          id: row.id,
          scope: row.scope,
          targetId: row.target_id,
          discountType: row.discount_type,
          value: row.value,
          active: row.active,
        }));
        if (products.length && categories.length) {
          useCatalog.getState().setCatalog(
            products,
            categories,
            discountsResult.error ? [] : discounts,
          );
        }
        if (discountsResult.error) {
          console.error("Could not load discount rules from Supabase.", discountsResult.error);
          useCatalog.getState().setSyncError(discountsResult.error.message);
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
