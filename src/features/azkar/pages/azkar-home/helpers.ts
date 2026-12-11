import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export const TAB_BAR_HEIGHT = 72;
export const BROWN = "#8A5A24";

export function formatCustomPreview(text?: string) {
  if (!text) return "";
  return text.length > 24 ? `${text.slice(0, 24)}…` : text;
}

export function getAzkarProgressLabels(
  stats: {
    total: number;
    completed: number;
    remaining: number;
    started: boolean;
  },
  t: (key: TranslationKey, params?: Record<string, string | number>) => string,
  formatDigits: (value: number | string) => string,
) {
  const statusLabel =
    stats.total > 0 && stats.completed === stats.total
      ? t("azkar.statusDone")
      : stats.started
        ? t("azkar.statusInProgress")
        : t("azkar.statusNotStarted");

  const remainingLabel =
    stats.remaining === 0
      ? t("azkar.wirdDone")
      : t("azkar.wirdRemaining", { count: formatDigits(stats.remaining) });

  return { statusLabel, remainingLabel };
}
