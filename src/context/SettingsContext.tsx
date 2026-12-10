import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";

import { STORAGE_KEYS } from "@/constants/storageKeys";
import { usePersistedState } from "../hooks/usePersistedState";
import {
  formatNumber,
  translate,
  type Locale,
  type TranslationKey,
} from "../i18n";

export const FONT_SIZE_MIN = 18;
export const FONT_SIZE_MAX = 36;
export const FONT_SIZE_DEFAULT = 24;

type SettingsContextValue = {
  fontSize: number;
  setFontSize: (size: number) => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  isRTL: boolean;
  textAlign: "right" | "left";
  writingDirection: "rtl" | "ltr";
  rowDirection: "row-reverse" | "row";
  alignStart: "flex-end" | "flex-start";
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  formatDigits: (value: number | string) => string;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSize] = usePersistedState(
    STORAGE_KEYS.settings.fontSize,
    FONT_SIZE_DEFAULT,
  );
  const [locale, setLocaleState] = usePersistedState<Locale>(
    STORAGE_KEYS.settings.locale,
    "ar",
  );

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState((prev) => (prev === next ? prev : next));
    },
    [setLocaleState],
  );

  const isRTL = locale === "ar";
  const textAlign = isRTL ? "right" : "left";
  const writingDirection = isRTL ? "rtl" : "ltr";
  const rowDirection = isRTL ? "row-reverse" : "row";
  const alignStart = isRTL ? "flex-end" : "flex-start";

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translate(locale, key, params),
    [locale],
  );

  const formatDigits = useCallback(
    (value: number | string) => formatNumber(value, locale),
    [locale],
  );

  const value = useMemo<SettingsContextValue>(
    () => ({
      fontSize,
      setFontSize,
      locale,
      setLocale,
      isRTL,
      textAlign,
      writingDirection,
      rowDirection,
      alignStart,
      t,
      formatDigits,
    }),
    [
      fontSize,
      setFontSize,
      locale,
      setLocale,
      isRTL,
      textAlign,
      writingDirection,
      rowDirection,
      alignStart,
      t,
      formatDigits,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return context;
}

export function useTranslation() {
  const {
    locale,
    setLocale,
    isRTL,
    textAlign,
    writingDirection,
    rowDirection,
    alignStart,
    t,
    formatDigits,
  } = useSettings();
  return {
    locale,
    setLocale,
    isRTL,
    textAlign,
    writingDirection,
    rowDirection,
    alignStart,
    t,
    formatDigits,
  };
}
