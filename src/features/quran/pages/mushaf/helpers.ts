import { useCallback, useEffect, useState } from "react";

import type { Ayah, MushafPage } from "@/constants/mushaf";
import { SURAHS } from "@/constants/surahs";
import type { TranslationKey } from "@/i18n";
import { classifyErrorKey } from "@/services/networkErrors";
import { fetchMushafPage } from "@/services/quranApi";
import { toArabicDigits } from "@/utils/arabic";

export const TAB_BAR_HEIGHT = 72;
export const GOLD = "#B39A5E";
export const AYAH_HIGHLIGHT = "rgba(126, 214, 195, 0.22)";
export const LINE_HEIGHT_RATIO = 1.78;
export const PANEL_SWITCH_DELAY = 350;

/** Counts base Arabic characters (excluding zero-width tashkeel marks) for accurate Mushaf page auto-fit */
export function countBaseQuranChars(ayahs: Ayah[]): number {
  let total = 0;
  for (const a of ayahs) {
    const base = a.text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
    total += base.length + 4; // +4 for ayah marker & spacing
  }
  return Math.max(1, total);
}

/** Computes the ideal Uthmanic font size so the full Mushaf page fits on one screen without scrolling */
export function computeAutoFitFontSize(params: {
  ayahs: Ayah[];
  availWidth: number;
  availHeight: number;
  startsSurah: boolean;
  showBasmala: boolean;
}): number {
  const { ayahs, availWidth, availHeight, startsSurah, showBasmala } = params;
  if (availWidth <= 0 || availHeight <= 0 || ayahs.length === 0) return 20;

  const headerReserve = (startsSurah ? 68 : 0) + (showBasmala ? 58 : 0);
  const usableHeight = Math.max(220, availHeight - headerReserve - 20);
  const usableWidth = Math.max(220, availWidth - 16);
  const baseChars = countBaseQuranChars(ayahs);

  for (let size = 26; size >= 13; size -= 0.5) {
    const charsPerLine = Math.max(12, usableWidth / (size * 0.49));
    const lines = Math.ceil(baseChars / charsPerLine);
    const neededHeight = lines * (size * LINE_HEIGHT_RATIO);
    if (neededHeight <= usableHeight * 0.94) {
      return size;
    }
  }
  return 13;
}

export type Panel = "none" | "sheet" | "note" | "tafsir" | "font";
export type MushafViewMode = "image" | "text";

export const READING_TAB_KEYS: { labelKey: TranslationKey; value: string }[] = [
  { labelKey: "quran.modeMushafImage", value: "image" },
  { labelKey: "quran.modeTextReading", value: "text" },
  { labelKey: "quran.modePageAyahs", value: "ayahs" },
  { labelKey: "quran.modeAudio", value: "audio" },
];

export const ayahKey = (ayah: Ayah) => `${ayah.surahId}-${ayah.number}`;

export const formatAyahMarker = (num: number) =>
  `\u00A0\u2066(${toArabicDigits(num)})\u2069`;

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
  const [loadErrorKey, setLoadErrorKey] = useState<TranslationKey | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoadingPage(true);
    setLoadErrorKey(null);

    fetchMushafPage(pageNumber)
      .then((data) => {
        if (!cancelled) {
          setMushafPage(data);
          setLoadingPage(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadErrorKey(classifyErrorKey(err, "errors.mushafLoadFailed"));
          setLoadingPage(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pageNumber, attempt]);

  return { mushafPage, loadingPage, loadErrorKey, retry };
}
