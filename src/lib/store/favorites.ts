"use client";

import { create } from "zustand";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface FavoritesData {
  likedProductIds: string[];
  likeCounts: Record<string, number>;
}

interface FavoritesState extends FavoritesData {
  userId: string | null;
  ready: boolean;
  loading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  loadForUser: (userId: string) => Promise<void>;
  toggle: (productId: string) => Promise<void>;
}

async function loadFavoritesData(userId: string): Promise<FavoritesData> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const [likesResult, countsResult] = await Promise.all([
    supabase.from("product_likes").select("product_id").eq("user_id", userId),
    supabase.rpc("get_product_like_counts"),
  ]);
  if (likesResult.error) throw likesResult.error;
  if (countsResult.error) throw countsResult.error;

  return {
    likedProductIds: (likesResult.data ?? []).map((like) => like.product_id),
    likeCounts: Object.fromEntries(
      (countsResult.data ?? []).map((item) => [item.product_id, item.like_count]),
    ),
  };
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "Could not load menu favorites.";
}

export const useFavorites = create<FavoritesState>((set, get) => ({
  likedProductIds: [],
  likeCounts: {},
  userId: null,
  ready: false,
  loading: false,
  error: null,
  initialize: async () => {
    if (get().loading) return;
    set({ loading: true, error: null });

    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase is not configured.");

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      let userId = sessionData.session?.user.id;
      if (!userId) {
        const { data, error } = await supabase.auth.signInAnonymously();
        if (error) throw error;
        if (!data.user) throw new Error("Supabase did not create an anonymous user.");
        userId = data.user.id;
      }

      const favorites = await loadFavoritesData(userId);
      set({ ...favorites, userId, ready: true, loading: false, error: null });
    } catch (error) {
      console.error("Could not initialize global menu favorites.", error);
      set({ ready: false, loading: false, error: errorMessage(error) });
    }
  },
  loadForUser: async (userId) => {
    if (get().loading || (get().ready && get().userId === userId)) return;
    set({ loading: true, error: null });

    try {
      const favorites = await loadFavoritesData(userId);
      set({ ...favorites, userId, ready: true, loading: false, error: null });
    } catch (error) {
      console.error("Could not refresh global menu favorites.", error);
      set({ ready: false, loading: false, error: errorMessage(error) });
    }
  },
  toggle: async (productId) => {
    const { userId, likedProductIds, ready } = get();
    if (!ready || !userId) return;

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      set({ error: "Supabase is not configured." });
      return;
    }

    const isLiked = likedProductIds.includes(productId);
    set({ loading: true, error: null });

    try {
      const result = isLiked
        ? await supabase
            .from("product_likes")
            .delete()
            .eq("product_id", productId)
            .eq("user_id", userId)
        : await supabase.from("product_likes").insert({ product_id: productId, user_id: userId });
      if (result.error) throw result.error;

      const favorites = await loadFavoritesData(userId);
      set({ ...favorites, loading: false, error: null });
    } catch (error) {
      console.error("Could not update menu favorite.", error);
      set({ loading: false, error: errorMessage(error) });
    }
  },
}));
