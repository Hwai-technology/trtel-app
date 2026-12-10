import ar from "./locales/ar.json";
import en from "./locales/en.json";
import type {
  Locale,
  TranslationKey,
  TranslationParams,
} from "@/interfaces/shared/i18n.interface";
import { toArabicDigits, toEnglishDigits } from "@/utils/arabic";

export type { Locale, TranslationKey, TranslationParams };

const DICTIONARIES: Record<Locale, Record<string, unknown>> = {
  ar,
  en,
};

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

export function translate(
  locale: Locale,
  key: TranslationKey,
  params?: TranslationParams,
): string {
  const template =
    resolvePath(DICTIONARIES[locale], key) ??
    resolvePath(DICTIONARIES.ar, key) ??
    key;

  if (!params) return template;

  return template.replace(/\{\{(\w+)\}\}/g, (_, paramName: string) => {
    const raw = params[paramName];
    if (raw === undefined || raw === null) return "";
    return String(raw);
  });
}

export function formatNumber(value: number | string, locale: Locale): string {
  return locale === "ar"
    ? toArabicDigits(value)
    : toEnglishDigits(String(value));
}
