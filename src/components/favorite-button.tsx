"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/cn";
import { useFavorites } from "@/lib/store/favorites";
import { useT } from "@/lib/use-t";

interface Props {
  productId: string;
}

export function FavoriteButton({ productId }: Props) {
  const t = useT();
  const liked = useFavorites((state) => state.likedProductIds.includes(productId));
  const count = useFavorites((state) => state.likeCounts[productId] ?? 0);
  const ready = useFavorites((state) => state.ready);
  const loading = useFavorites((state) => state.loading);
  const toggle = useFavorites((state) => state.toggle);

  return (
    <button
      type="button"
      onClick={() => void toggle(productId)}
      disabled={!ready || loading}
      aria-label={t(liked ? "favorites.remove" : "favorites.add")}
      aria-pressed={liked}
      title={t(liked ? "favorites.remove" : "favorites.add")}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface/95 px-2.5 text-xs font-semibold shadow-sm backdrop-blur transition-colors",
        liked ? "text-rose-600" : "text-foreground hover:text-rose-600",
        (!ready || loading) && "cursor-not-allowed opacity-60",
      )}
    >
      <Heart className={cn("size-4", liked && "fill-current")} />
      <span>{count}</span>
    </button>
  );
}
