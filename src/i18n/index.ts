import { Platform } from "react-native";

import ar from "./locales/ar.json";
import en from "./locales/en.json";
import type {
  Locale,
  TranslationKey,
  TranslationParams,
} from "@/interfaces/shared/i18n.interface";
import { toEnglishDigits } from "@/utils/arabic";

export type { Locale, TranslationKey, TranslationParams };

const DICTIONARIES: Record<Locale, Record<string, unknown>> = {
  ar,
  en,
};

const RLM = "\u200F";
const ANDROID_ARABIC_PAD = "\u2009\u200F";

function resolvePath(obj: Record<string, unknown>, path: string): string | null {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return null;
    }
  }
  return typeof current === "string" ? current : null;
}

/**
 * Ensures proper RTL paragraph direction for Arabic strings starting with digits/Latin
 * (e.g. "6 أحرف على الأقل") under forced-LTR I18nManager, and adds a thin-space guard
 * inside Android StaticLayout so connected Arabic ligatures (like final "ـم" in Tajawal)
 * never clip on Xiaomi MIUI/HyperOS, Samsung, or OnePlus devices.
 */
function formatLocalizedOutput(text: string, locale: Locale): string {
  if (locale !== "ar" || text.length === 0) return text;
  const withRlm = text.startsWith(RLM) ? text : `${RLM}${text}`;
  if (Platform.OS === "android") {
    return withRlm.endsWith(ANDROID_ARABIC_PAD)
      ? withRlm
      : `${withRlm}${ANDROID_ARABIC_PAD}`;
  }
  return withRlm;
}

export function translate(
  locale: Locale,
  key: TranslationKey,
  params?: TranslationParams,
): string {
  const template =
    resolvePath(DICTIONARIES[locale], key) ??
    resolvePath(DICTIONARIES.ar, key) ??
    key;

  const interpolated = !params
    ? template
    : template.replace(/\{\{(\w+)\}\}/g, (_, paramName: string) => {
        const raw = params[paramName];
        if (raw === undefined || raw === null) return "";
        return String(raw);
      });

  return formatLocalizedOutput(interpolated, locale);
}

export function formatNumber(value: number | string, _locale?: Locale): string {
  return toEnglishDigits(String(value));
}
