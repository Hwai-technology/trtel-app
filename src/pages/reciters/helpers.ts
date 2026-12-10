import { SURAHS } from "@/constants/surahs";
import {
  getReciterMoshafs,
  matchesRiwayahFilter,
  type Reciter,
  type ReciterMoshaf,
  type RiwayahFilter,
} from "@/services/recitersApi";
import { normalizeArabic, toArabicDigits } from "@/utils/arabic";

export type MainTab = "reciters" | "saved" | "downloads";
export type ReciterFilter = "all" | "favorites";

export function formatSizeMB(bytes: number, fallbackLabel = "Saved locally") {
  if (!bytes || bytes <= 0) return fallbackLabel;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function filterRecitersList(
  reciters: Reciter[],
  filter: ReciterFilter,
  favoriteIds: number[],
  query: string,
  riwayahFilter: RiwayahFilter = "all",
) {
  const needle = normalizeArabic(query.trim());
  return reciters.filter((r) => {
    if (filter === "favorites" && !favoriteIds.includes(r.id)) return false;

    const moshafs = getReciterMoshafs(r);
    if (
      riwayahFilter !== "all" &&
      !moshafs.some((m) => matchesRiwayahFilter(m.name, riwayahFilter))
    ) {
      return false;
    }

    if (!needle) return true;
    const moshafNames = moshafs.map((m) => m.name).join(" ");
    return normalizeArabic(`${r.name} ${moshafNames}`).includes(needle);
  });
}

export function filterReciterSurahs(
  reciter: Reciter,
  query: string,
  moshaf?: ReciterMoshaf,
) {
  const activeMoshaf = moshaf ?? reciter.moshaf;
  const allowed = new Set(activeMoshaf.surahList);
  const needle = normalizeArabic(query.trim());
  return SURAHS.filter((s) => {
    if (allowed.size > 0 && !allowed.has(s.id)) return false;
    if (!needle) return true;
    return (
      normalizeArabic(s.name).includes(needle) || String(s.id).includes(needle)
    );
  });
}
