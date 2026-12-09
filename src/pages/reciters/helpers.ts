import { SURAHS } from "@/constants/surahs";
import type { Reciter } from "@/services/recitersApi";
import { normalizeArabic, toArabicDigits } from "@/utils/arabic";

export type MainTab = "reciters" | "saved" | "downloads";
export type ReciterFilter = "all" | "favorites";

export const MAIN_TABS = [
  { label: "القرّاء", value: "reciters" },
  { label: "المحفوظة", value: "saved" },
  { label: "التنزيلات", value: "downloads" },
];

export function formatSizeMB(bytes: number) {
  if (!bytes || bytes <= 0) return "محفوظ محلياً";
  const mb = bytes / (1024 * 1024);
  return `${toArabicDigits(mb.toFixed(1))} MB`;
}

export function filterRecitersList(
  reciters: Reciter[],
  filter: ReciterFilter,
  favoriteIds: number[],
  query: string,
) {
  const needle = normalizeArabic(query.trim());
  return reciters.filter((r) => {
    if (filter === "favorites" && !favoriteIds.includes(r.id)) return false;
    if (!needle) return true;
    return normalizeArabic(`${r.name} ${r.moshaf.name}`).includes(needle);
  });
}

export function filterReciterSurahs(reciter: Reciter, query: string) {
  const allowed = new Set(reciter.moshaf.surahList);
  const needle = normalizeArabic(query.trim());
  return SURAHS.filter((s) => {
    if (allowed.size > 0 && !allowed.has(s.id)) return false;
    if (!needle) return true;
    return (
      normalizeArabic(s.name).includes(needle) || String(s.id).includes(needle)
    );
  });
}
