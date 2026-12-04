"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Cloud, RefreshCw } from "lucide-react";
import { usePrefs } from "@/lib/store/prefs";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useHydrated } from "@/lib/use-hydrated";
import { useT } from "@/lib/use-t";
import type { DictKey } from "@/lib/i18n";
import type { Session } from "@supabase/supabase-js";

const ChefScene = dynamic(() => import("@/components/three/chef-scene"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-surface-muted">
      <div className="size-8 animate-spin rounded-full border-2 border-border border-t-brand" />
    </div>
  ),
});

const greetingKeys: DictKey[] = [
  "chef.greeting",
  "chef.line1",
  "chef.line2",
  "chef.line3",
  "chef.line4",
  "chef.line5",
];

export function Hero() {
  const t = useT();
  const theme = usePrefs((s) => s.theme);
  const [index, setIndex] = useState(0);
  const [wave, setWave] = useState(0);
  const [customerName, setCustomerName] = useState<string | null>(null);
  const mounted = useHydrated();

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % greetingKeys.length);
      setWave((w) => w + 1);
    }, 5200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const updateGreeting = (session: Session | null) => {
      const value = session?.user.is_anonymous
        ? null
        : session?.user.user_metadata.full_name;
      setCustomerName(typeof value === "string" && value.trim() ? value.trim() : null);
    };

    let active = true;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        console.error("Could not load customer name for the greeting.", error);
        return;
      }
      updateGreeting(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) updateGreeting(session);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const nextGreeting = () => {
    setIndex((i) => (i + 1) % greetingKeys.length);
    setWave((w) => w + 1);
  };

  return (
    <section className="overflow-hidden border-b border-border">
      <div className="relative h-[52svh] min-h-[360px] max-h-[720px] w-full overflow-hidden bg-surface-muted sm:h-[62svh] sm:min-h-[480px]">
        {mounted && <ChefScene dark={theme === "dark"} wave={wave} />}

        <div className="pointer-events-none absolute inset-x-0 top-2 z-10 flex justify-center px-3 sm:top-3">
          <div className="relative">
            <span className="pointer-events-none absolute -top-1 left-8 z-0 size-5 rounded-full border border-border bg-surface/95" />
            <span className="pointer-events-none absolute -top-2 left-12 z-0 size-7 rounded-full border border-border bg-surface/95" />
            <div className="pointer-events-auto relative z-10 flex max-w-[92vw] items-center gap-2 rounded-full border border-border bg-surface/95 px-3 py-1.5 shadow-lg backdrop-blur sm:gap-3 sm:px-4 sm:py-2">
              <Cloud className="size-5 shrink-0 fill-brand-soft text-brand" />
              <p
                key={index}
                className="animate-bubble-pop max-w-[72vw] text-center text-xs font-semibold leading-snug sm:text-sm"
              >
                {index === 0 && customerName
                  ? `${t("chef.hello")} ${customerName}! 👋`
                  : t(greetingKeys[index])}
              </p>
              <button
                type="button"
                onClick={nextGreeting}
                aria-label={t("chef.next")}
                title={t("chef.next")}
                className="grid size-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <RefreshCw className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
