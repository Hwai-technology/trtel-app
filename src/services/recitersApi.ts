import AsyncStorage from "@react-native-async-storage/async-storage";

export type ReciterMoshaf = {
  id: number;
  name: string; // e.g. "حفص عن عاصم - مرتل"
  server: string; // Base URL ending with "/"
  surahTotal: number;
  surahList: number[];
};

export type Reciter = {
  id: number;
  name: string;
  letter: string;
  moshaf: ReciterMoshaf;
};

const RECITERS_CACHE_KEY = "tarteel:reciters-list:v1";

/** Curated offline fallback reciters if opened without internet before first fetch */
export const FALLBACK_RECITERS: Reciter[] = [
  {
    id: 123,
    name: "مشاري راشد العفاسي",
    letter: "م",
    moshaf: {
      id: 123,
      name: "حفص عن عاصم - مرتل",
      server: "https://server8.mp3quran.net/afs/",
      surahTotal: 114,
      surahList: Array.from({ length: 114 }, (_, i) => i + 1),
    },
  },
  {
    id: 102,
    name: "ماهر المعيقلي",
    letter: "م",
    moshaf: {
      id: 102,
      name: "حفص عن عاصم - مرتل",
      server: "https://server12.mp3quran.net/maher/",
      surahTotal: 114,
      surahList: Array.from({ length: 114 }, (_, i) => i + 1),
    },
  },
  {
    id: 51,
    name: "عبد الباسط عبد الصمد",
    letter: "ع",
    moshaf: {
      id: 51,
      name: "حفص عن عاصم - مرتل",
      server: "https://server7.mp3quran.net/basit/",
      surahTotal: 114,
      surahList: Array.from({ length: 114 }, (_, i) => i + 1),
    },
  },
  {
    id: 118,
    name: "محمود خليل الحصري",
    letter: "م",
    moshaf: {
      id: 118,
      name: "حفص عن عاصم - مرتل",
      server: "https://server13.mp3quran.net/husr/",
      surahTotal: 114,
      surahList: Array.from({ length: 114 }, (_, i) => i + 1),
    },
  },
  {
    id: 112,
    name: "محمد صديق المنشاوي",
    letter: "م",
    moshaf: {
      id: 112,
      name: "حفص عن عاصم - مرتل",
      server: "https://server10.mp3quran.net/minsh/",
      surahTotal: 114,
      surahList: Array.from({ length: 114 }, (_, i) => i + 1),
    },
  },
  {
    id: 31,
    name: "سعود الشريم",
    letter: "س",
    moshaf: {
      id: 31,
      name: "حفص عن عاصم - مرتل",
      server: "https://server7.mp3quran.net/shur/",
      surahTotal: 114,
      surahList: Array.from({ length: 114 }, (_, i) => i + 1),
    },
  },
];

/** Builds the MP3 URL for a given reciter & surah number (1..114) */
export function buildSurahAudioUrl(reciter: Reciter, surahId: number): string {
  const base = reciter.moshaf.server.endsWith("/")
    ? reciter.moshaf.server
    : `${reciter.moshaf.server}/`;
  return `${base}${String(surahId).padStart(3, "0")}.mp3`;
}

/** Fetches all Arabic reciters from MP3Quran API v3, sorted alphabetically, with offline cache */
export async function fetchReciters(): Promise<Reciter[]> {
  try {
    const res = await fetch("https://mp3quran.net/api/v3/reciters?language=ar");
    if (!res.ok) {
      throw new Error(`MP3Quran API error: ${res.status}`);
    }
    const json = await res.json();
    const raw = json?.reciters;
    if (!Array.isArray(raw)) {
      throw new Error("Invalid reciters response");
    }

    const parsed: Reciter[] = [];
    for (const r of raw) {
      const moshafs = Array.isArray(r.moshaf) ? r.moshaf : [];
      // Pick the moshaf with the most surahs (preferring full 114 Hafs)
      const best = [...moshafs].sort(
        (a: any, b: any) =>
          (Number(b.surah_total) || 0) - (Number(a.surah_total) || 0),
      )[0];
      if (!best?.server) continue;

      const surahList = String(best.surah_list ?? "")
        .split(",")
        .map((n: string) => Number(n.trim()))
        .filter((n: number) => n >= 1 && n <= 114);

      parsed.push({
        id: Number(r.id),
        name: String(r.name ?? "").trim(),
        letter: String(r.letter ?? "").trim() || String(r.name ?? "").charAt(0),
        moshaf: {
          id: Number(best.id) || Number(r.id),
          name: String(best.name ?? "حفص عن عاصم").trim(),
          server: String(best.server).trim(),
          surahTotal: Number(best.surah_total) || surahList.length,
          surahList,
        },
      });
    }

    parsed.sort((a, b) => a.name.localeCompare(b.name, "ar"));

    if (parsed.length > 0) {
      void AsyncStorage.setItem(RECITERS_CACHE_KEY, JSON.stringify(parsed)).catch(
        () => {},
      );
      return parsed;
    }
  } catch {
    // Fall back to cache or curated list
  }

  try {
    const cached = await AsyncStorage.getItem(RECITERS_CACHE_KEY);
    if (cached) {
      const list = JSON.parse(cached) as Reciter[];
      if (Array.isArray(list) && list.length > 0) return list;
    }
  } catch {}

  return FALLBACK_RECITERS;
}
