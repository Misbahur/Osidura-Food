"use client";

import { useEffect } from "react";
import { usePrefs } from "@/lib/store/prefs";

export function ThemeSync() {
  const theme = usePrefs((s) => s.theme);
  const locale = usePrefs((s) => s.locale);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
}
