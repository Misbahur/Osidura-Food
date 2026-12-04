"use client";

import { useCallback } from "react";
import { t, type DictKey } from "@/lib/i18n";
import { usePrefs } from "@/lib/store/prefs";
import type { Locale, LocalizedText } from "@/lib/data/menu";

export const useLocale = (): Locale => usePrefs((s) => s.locale);

export const useT = () => {
  const locale = useLocale();
  return useCallback((key: DictKey) => t(locale, key), [locale]);
};

export const useLocalized = () => {
  const locale = useLocale();
  return useCallback((text: LocalizedText) => text[locale], [locale]);
};
