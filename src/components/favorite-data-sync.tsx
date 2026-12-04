"use client";

import { useEffect } from "react";
import { useFavorites } from "@/lib/store/favorites";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useT } from "@/lib/use-t";

export function FavoriteDataSync() {
  const t = useT();
  const error = useFavorites((state) => state.error);
  const initialize = useFavorites((state) => state.initialize);
  const loadForUser = useFavorites((state) => state.loadForUser);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    void initialize();
    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      window.setTimeout(() => {
        if (event === "SIGNED_OUT") {
          void initialize();
        } else if (session?.user.id) {
          void loadForUser(session.user.id);
        }
      }, 0);
    });

    return () => data.subscription.unsubscribe();
  }, [initialize, loadForUser]);

  if (!error) return null;

  return (
    <div role="alert" className="border-b border-border bg-surface-muted/70">
      <div className="container-page flex flex-col gap-1 py-2 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div>
          <p className="font-semibold">{t("favorites.error")}</p>
          <p className="text-xs text-muted">{error}</p>
        </div>
        <button
          type="button"
          onClick={() => void initialize()}
          className="shrink-0 self-start font-semibold text-brand hover:underline sm:self-auto"
        >
          {t("favorites.retry")}
        </button>
      </div>
    </div>
  );
}
