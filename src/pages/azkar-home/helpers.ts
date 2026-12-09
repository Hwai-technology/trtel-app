import { countLabel } from "@/utils/arabic";

export const TAB_BAR_HEIGHT = 72;
export const BROWN = "#8A5A24";

export const DHIKR_FORMS = {
  one: "ذكر واحد",
  two: "ذكران",
  few: "أذكار",
  many: "ذكراً",
};

export const DUA_FORMS = {
  one: "دعاء واحد",
  two: "دعاءان",
  few: "أدعية",
  many: "دعاء",
};

export function formatCustomPreview(text?: string) {
  if (!text) return "";
  return text.length > 24 ? `${text.slice(0, 24)}…` : text;
}

export function getAzkarProgressLabels(stats: {
  total: number;
  completed: number;
  remaining: number;
  started: boolean;
}) {
  const statusLabel =
    stats.total > 0 && stats.completed === stats.total
      ? "مكتمل"
      : stats.started
        ? "قيد الإكمال"
        : "لم يبدأ";

  const remainingLabel =
    stats.remaining === 0
      ? "اكتمل الورد"
      : `بقي ${countLabel(stats.remaining, {
          one: "ذكر واحد مبارك",
          two: "ذكران مباركان",
          few: "أذكار مباركة",
          many: "ذكراً مباركاً",
        })}`;

  return { statusLabel, remainingLabel };
}
