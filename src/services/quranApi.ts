import { API_ENDPOINTS } from "@/constants/endpoints";
import { BASMALA } from "@/constants/mushaf";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import type {
  AlQuranPageAyahDto,
  Ayah,
  MushafLine,
  MushafPage,
  MushafWord,
} from "@/interfaces/quran/mushaf.interface";
import { cachedFetch } from "@/services/apiCache";
import { fetchWithTimeout } from "@/services/networkErrors";
import { toArabicDigits } from "@/utils/arabic";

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

/** Removes Uthmanic annotation glyphs that render as broken dotted circles in Android Skia */
export function sanitizeUthmanicText(text: string): string {
  return text
    .replace(/[\u06DE\u06DF\u06E0\u06EA\u06EB\u06EC\u06ED]/g, "")
    .trim();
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

interface QuranComWordDto {
  id?: number;
  position?: number;
  text_uthmani?: string;
  text?: string;
  line_number?: number;
  char_type_name?: string;
}

interface QuranComVerseDto {
  verse_key?: string;
  verse_number?: number;
  juz_number?: number;
  hizb_number?: number;
  rub_el_hizb_number?: number;
  words?: QuranComWordDto[];
}

async function fetchMadinahPageFromQuranCom(
  safePage: number,
): Promise<MushafPage> {
  const res = await fetchWithTimeout(
    API_ENDPOINTS.quranCom.mushafPageWords(safePage),
    undefined,
    10_000,
  );
  const json = (await res.json()) as { verses?: QuranComVerseDto[] };
  const verses = json?.verses;
  if (!Array.isArray(verses) || verses.length === 0) {
    throw new Error("Empty Quran.com Mushaf page response");
  }

  const first = verses[0];
  const juz = Number(first.juz_number) || 1;
  const hizb = Number(first.hizb_number) || 1;
  const rub = Number(first.rub_el_hizb_number) || 1;
  const quarter = ((rub - 1) % 4) + 1;

  const ayahs: Ayah[] = [];
  const linesMap = new Map<number, MushafLine>();
  const surahStartLines = new Map<number, number>();

  for (const v of verses) {
    const [surahStr, ayahStr] = String(v.verse_key ?? "1:1").split(":");
    const surahId = Number(surahStr) || 1;
    const ayahNumber = Number(ayahStr) || Number(v.verse_number) || 1;
    const words = Array.isArray(v.words) ? v.words : [];

    const wordTexts: string[] = [];
    let wordPosition = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const lineNumber = Number(w.line_number) || 1;
      const isEndMarker = w.char_type_name === "end";
      if (!isEndMarker) {
        wordPosition += 1;
      }
      const rawText = String(w.text_uthmani ?? w.text ?? "").trim();
      const cleanText = sanitizeUthmanicText(rawText);

      if (!isEndMarker && cleanText) {
        wordTexts.push(cleanText);
      }

      if (ayahNumber === 1 && !surahStartLines.has(surahId)) {
        surahStartLines.set(surahId, lineNumber);
      }

      if (!linesMap.has(lineNumber)) {
        linesMap.set(lineNumber, { lineNumber, words: [] });
      }
      const line = linesMap.get(lineNumber)!;
      const wordItem: MushafWord = {
        id: `${surahId}-${ayahNumber}-${w.id ?? i}`,
        surahId,
        ayahNumber,
        position: isEndMarker ? undefined : Number(w.position) || wordPosition,
        text: isEndMarker ? toArabicDigits(ayahNumber) : cleanText,
        isEndMarker,
      };
      if (wordItem.text) {
        line.words.push(wordItem);
      }
    }

    ayahs.push({
      surahId,
      number: ayahNumber,
      text:
        surahId === 1 && ayahNumber === 1
          ? BASMALA
          : wordTexts.join(" ").trim(),
    });
  }

  for (const [surahId, lineNum] of surahStartLines.entries()) {
    const targetLine = linesMap.get(lineNum);
    if (targetLine && !targetLine.surahHeaderId) {
      targetLine.surahHeaderId = surahId;
      targetLine.showBasmala = surahId !== 1 && surahId !== 9;
    }
  }

  const lines = Array.from(linesMap.values()).sort(
    (a, b) => a.lineNumber - b.lineNumber,
  );

  return {
    page: safePage,
    surahId: ayahs[0]?.surahId ?? 1,
    juz,
    hizb,
    quarter,
    juzLabel: formatJuzLabel(juz),
    hizbLabel: `الحزب ${toArabicDigits(hizb)}`,
    quarterLabel: `الربع ${toArabicDigits(quarter)} · الحزب ${toArabicDigits(hizb)}`,
    ayahs,
    lines,
  };
}

/**
 * Loads any Mushaf page (1..604) from memory & AsyncStorage cache first,
 * preferring the exact 15-line Madinah Mushaf layout from Quran.com API v4
 * with graceful fallback to AlQuran.cloud Uthmani API.
 */
export async function fetchMushafPage(page: number): Promise<MushafPage> {
  const safePage = Math.min(604, Math.max(1, Math.floor(page)));
  const cacheKey = `${STORAGE_KEYS.cache.mushafPagePrefix}v4:${safePage}`;

  return cachedFetch<MushafPage>(cacheKey, async () => {
    try {
      return await fetchMadinahPageFromQuranCom(safePage);
    } catch {
      const res = await fetchWithTimeout(
        API_ENDPOINTS.alquran.mushafPage(safePage),
      );
      const json = (await res.json()) as {
        data?: { ayahs?: AlQuranPageAyahDto[] };
      };
      const rawAyahs = json?.data?.ayahs;
      if (!Array.isArray(rawAyahs) || rawAyahs.length === 0) {
        throw new Error("Empty Mushaf page response");
      }

      const first = rawAyahs[0];
      const juz: number = Number(first.juz) || 1;
      const hizbQuarter: number = Number(first.hizbQuarter) || 1;
      const hizb = Math.ceil(hizbQuarter / 4);
      const quarter = ((hizbQuarter - 1) % 4) + 1;

      const ayahs: Ayah[] = rawAyahs.map((a: AlQuranPageAyahDto) => {
        const sId = Number(a.surah?.number) || 1;
        const num = Number(a.numberInSurah) || 1;
        const rawText =
          sId === 1 && num === 1
            ? BASMALA
            : stripLeadingBasmala(String(a.text ?? ""), sId, num);
        const text = sanitizeUthmanicText(rawText);
        return {
          surahId: sId,
          number: num,
          text,
        };
      });

      return {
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
    }
  });
}
