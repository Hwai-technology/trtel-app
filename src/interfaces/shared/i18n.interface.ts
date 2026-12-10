import type ar from "@/i18n/locales/ar.json";

export type Locale = "ar" | "en";

type NestedKeyOf<T> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? `${K}.${NestedKeyOf<T[K]>}`
    : K;
}[keyof T & string];

export type TranslationKey = NestedKeyOf<typeof ar>;

export type TranslationParams = Record<string, string | number>;
