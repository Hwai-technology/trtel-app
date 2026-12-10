import { cachedFetch } from "@/services/apiCache";
import { fetchWithTimeout } from "@/services/networkErrors";
import { sanitizeUthmanicText } from "@/services/quranApi";

export interface DailyAyah {
  globalNumber: number;
  surahNumber: number;
  ayahNumber: number;
  text: string;
  page: number;
}

const TOTAL_QURAN_AYAHS = 6236;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Curated offline fallback verses so the card always shows an authentic Quranic ayah */
const FALLBACK_VERSES: DailyAyah[] = [
  {
    globalNumber: 5479,
    surahNumber: 73,
    ayahNumber: 4,
    text: "وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا",
    page: 574,
  },
  {
    globalNumber: 159,
    surahNumber: 2,
    ayahNumber: 152,
    text: "فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ",
    page: 23,
  },
  {
    globalNumber: 1735,
    surahNumber: 13,
    ayahNumber: 28,
    text: "أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ",
    page: 252,
  },
  {
    globalNumber: 6095,
    surahNumber: 94,
    ayahNumber: 5,
    text: "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا",
    page: 596,
  },
  {
    globalNumber: 293,
    surahNumber: 2,
    ayahNumber: 286,
    text: "لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا",
    page: 49,
  },
  {
    globalNumber: 4058,
    surahNumber: 39,
    ayahNumber: 53,
    text: "لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ ۚ إِنَّ ٱللَّهَ يَغْفِرُ ٱلذُّنُوبَ جَمِيعًا",
    page: 464,
  },
  {
    globalNumber: 193,
    surahNumber: 2,
    ayahNumber: 186,
    text: "وَإِذَا سَأَلَكَ عِبَادِى عَنِّى فَإِنِّى قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ ٱلدَّاعِ إِذَا دَعَانِ",
    page: 28,
  },
  {
    globalNumber: 5220,
    surahNumber: 65,
    ayahNumber: 3,
    text: "وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥ",
    page: 558,
  },
];

function getTodayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** Deterministic daily ayah number (1..6236) that changes every calendar day */
function getDailyGlobalAyahNumber(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) % TOTAL_QURAN_AYAHS;
  }
  return Math.max(1, (hash % TOTAL_QURAN_AYAHS) + 1);
}

/** Picks a different random global ayah number (1..6236) */
function getRandomGlobalAyahNumber(): number {
  return Math.floor(Math.random() * TOTAL_QURAN_AYAHS) + 1;
}

export function getInitialFallbackAyah(random = false): DailyAyah {
  if (random) {
    return FALLBACK_VERSES[Math.floor(Math.random() * FALLBACK_VERSES.length)];
  }
  const key = getTodayDateKey();
  const idx =
    key.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    FALLBACK_VERSES.length;
  return FALLBACK_VERSES[idx];
}

async function fetchAyahByGlobalNumber(globalNumber: number): Promise<DailyAyah> {
  const res = await fetchWithTimeout(
    `https://api.alquran.cloud/v1/ayah/${globalNumber}/quran-uthmani`,
    undefined,
    10_000,
  );
  const json = (await res.json()) as {
    data?: {
      number?: number;
      text?: string;
      numberInSurah?: number;
      page?: number;
      surah?: { number?: number };
    };
  };
  const d = json?.data;
  if (!d?.text || !d?.surah?.number || !d?.numberInSurah) {
    throw new Error("Invalid ayah response");
  }
  return {
    globalNumber: d.number ?? globalNumber,
    surahNumber: d.surah.number,
    ayahNumber: d.numberInSurah,
    text: sanitizeUthmanicText(d.text),
    page: d.page ?? 1,
  };
}

/**
 * Fetches today's rotating daily ayah (cached per calendar day) or a fresh random ayah on demand.
 */
export async function fetchDailyAyah(random = false): Promise<DailyAyah> {
  try {
    if (random) {
      return await fetchAyahByGlobalNumber(getRandomGlobalAyahNumber());
    }
    const today = getTodayDateKey();
    const globalNumber = getDailyGlobalAyahNumber(today);
    return await cachedFetch<DailyAyah>(
      `tarteel.cache.dailyAyah:${today}`,
      () => fetchAyahByGlobalNumber(globalNumber),
      { ttlMs: ONE_DAY_MS },
    );
  } catch {
    return getInitialFallbackAyah(random);
  }
}
