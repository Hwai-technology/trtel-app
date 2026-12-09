import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  BASMALA,
  type Ayah,
  type MushafPage,
} from "@/constants/mushaf";
import { toArabicDigits } from "@/utils/arabic";

const CACHE_PREFIX = "tarteel:mushaf-page:v1:";

const JUZ_ORDINALS = [
  "الأول",
  "الثاني",
  "الثالث",
  "الرابع",
  "الخامس",
  "السادس",
  "السابع",
  "الثامن",
  "التاسع",
  "العاشر",
  "الحادي عشر",
  "الثاني عشر",
  "الثالث عشر",
  "الرابع عشر",
  "السادس عشر",
  "السادس عشر",
  "السابع عشر",
  "الثامن عشر",
  "التاسع عشر",
  "العشرون",
  "الحادي والعشرون",
  "الثاني والعشرون",
  "الثالث والعشرون",
  "الرابع والعشرون",
  "الخامس والعشرون",
  "السادس والعشرون",
  "السابع والعشرون",
  "الثامن والعشرون",
  "التاسع والعشرون",
  "الثلاثون",
];

function formatJuzLabel(juz: number) {
  if (juz === 15) return "الجزء الخامس عشر";
  const ord = JUZ_ORDINALS[juz - 1];
  return ord ? `الجزء ${ord}` : `الجزء ${toArabicDigits(juz)}`;
}

/** Strips leading Basmala from ayah 1 of non-Fatiha surahs so our dedicated Basmala header never duplicates it */
function stripLeadingBasmala(text: string, surahId: number, ayahNum: number) {
  if (surahId === 1 || ayahNum !== 1) return text;
  const trimmed = text.trim();
  const patterns = [
    /^بِسْمِ\s+ٱللَّهِ\s+ٱلرَّحْمَـٰنِ\s+ٱلرَّحِيمِ\s*/,
    /^بِسْمِ\s+اللَّهِ\s+الرَّحْمَٰنِ\s+الرَّحِيمِ\s*/,
    /^بِسۡمِ\s+ٱللَّهِ\s+ٱلرَّحۡمَـٰنِ\s+ٱلرَّحِیمِ\s*/,
  ];
  for (const p of patterns) {
    if (p.test(trimmed)) {
      const stripped = trimmed.replace(p, "").trim();
      if (stripped.length > 0) return stripped;
    }
  }
  // Fallback: if starts with Basmala prefix (first 38 chars normalized)
  if (trimmed.startsWith("بِسْمِ") || trimmed.startsWith("بِسۡمِ")) {
    const parts = trimmed.split(/\s+/);
    if (parts.length > 4) {
      return parts.slice(4).join(" ").trim();
    }
  }
  return trimmed;
}

/**
 * Loads any Mushaf page (1..604) from local cache first, then AlQuran.cloud Uthmani API,
 * caching the result in AsyncStorage for offline reading.
 */
export async function fetchMushafPage(page: number): Promise<MushafPage> {
  const safePage = Math.min(604, Math.max(1, Math.floor(page)));
  const cacheKey = `${CACHE_PREFIX}${safePage}`;

  // 1) Try AsyncStorage offline cache first
  try {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      return JSON.parse(cached) as MushafPage;
    }
  } catch {
    // Ignore cache read error
  }

  // 2) Fetch live from AlQuran.cloud (free, no API key)
  const res = await fetch(
    `https://api.alquran.cloud/v1/page/${safePage}/quran-uthmani`,
  );
  if (!res.ok) {
    throw new Error(`AlQuran API error: ${res.status}`);
  }
  const json = await res.json();
  const rawAyahs = json?.data?.ayahs;
  if (!Array.isArray(rawAyahs) || rawAyahs.length === 0) {
    throw new Error("Empty Mushaf page response");
  }

  const first = rawAyahs[0];
  const juz: number = Number(first.juz) || 1;
  const hizbQuarter: number = Number(first.hizbQuarter) || 1;
  const hizb = Math.ceil(hizbQuarter / 4);
  const quarter = ((hizbQuarter - 1) % 4) + 1;

  const ayahs: Ayah[] = rawAyahs.map((a: any) => {
    const sId = Number(a.surah?.number) || 1;
    const num = Number(a.numberInSurah) || 1;
    const text =
      sId === 1 && num === 1
        ? BASMALA
        : stripLeadingBasmala(String(a.text ?? ""), sId, num);
    return {
      surahId: sId,
      number: num,
      text,
    };
  });

  const pageData: MushafPage = {
    page: safePage,
    surahId: ayahs[0].surahId,
    juz,
    hizb,
    quarter,
    juzLabel: formatJuzLabel(juz),
    hizbLabel: `الحزب ${toArabicDigits(hizb)}`,
    quarterLabel: `الربع ${toArabicDigits(quarter)} · الحزب ${toArabicDigits(hizb)}`,
    ayahs,
  };

  void AsyncStorage.setItem(cacheKey, JSON.stringify(pageData)).catch(() => {});
  return pageData;
}
