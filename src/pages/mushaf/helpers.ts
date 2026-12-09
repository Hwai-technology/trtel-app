import { useEffect, useState } from "react";

import type { Ayah, MushafPage } from "@/constants/mushaf";
import { SURAHS } from "@/constants/surahs";
import { fetchMushafPage } from "@/services/quranApi";
import { toArabicDigits } from "@/utils/arabic";

export const TAB_BAR_HEIGHT = 72;
export const GOLD = "#B39A5E";
export const AYAH_HIGHLIGHT = "rgba(126, 214, 195, 0.22)";
export const LINE_HEIGHT_RATIO = 2.33;
export const PANEL_SWITCH_DELAY = 350;

export type Panel = "none" | "sheet" | "note" | "tafsir" | "font";

export const READING_TABS = [
  { label: "القراءة العادية", value: "reading" },
  { label: "ضبط الخط", value: "font" },
  { label: "الاستماع للسورة", value: "audio" },
  { label: "مكتبتي القرآنية", value: "library" },
];

export const ayahKey = (ayah: Ayah) => `${ayah.surahId}-${ayah.number}`;

export const formatAyahMarker = (num: number) =>
  `\uFD3F${toArabicDigits(num)}\uFD3E`;

export function resolveSurahForPage(pageNumber: number, loadedSurahId?: number) {
  const fallback =
    SURAHS.find((s) => s.page === pageNumber) ??
    [...SURAHS].reverse().find((s) => s.page <= pageNumber) ??
    SURAHS[0];
  return SURAHS.find((s) => s.id === loadedSurahId) ?? fallback;
}

export function formatSurahTitle(name: string) {
  return name.startsWith("سورة") ? name : `سورة ${name}`;
}

export function useMushafLoader(pageNumber: number) {
  const [mushafPage, setMushafPage] = useState<MushafPage | null>(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingPage(true);
    setLoadError(null);

    fetchMushafPage(pageNumber)
      .then((data) => {
        if (!cancelled) {
          setMushafPage(data);
          setLoadingPage(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("تعذر تحميل الصفحة. تحقق من الاتصال بالإنترنت.");
          setLoadingPage(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pageNumber]);

  return { mushafPage, loadingPage, loadError };
}
