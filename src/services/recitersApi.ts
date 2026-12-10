import { API_ENDPOINTS } from "@/constants/endpoints";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import type {
  Mp3QuranReciterDto,
  Reciter,
  ReciterMoshaf,
  RiwayahFilter,
} from "@/interfaces/quran/audio.interface";
import { cachedFetch } from "@/services/apiCache";
import { fetchWithTimeout } from "@/services/networkErrors";

export type { Reciter, ReciterMoshaf, RiwayahFilter };

export const RIWAYAH_FILTER_OPTIONS: { label: string; value: RiwayahFilter }[] =
  [
    { label: "كل القراءات", value: "all" },
    { label: "حفص عن عاصم", value: "hafs" },
    { label: "ورش عن نافع", value: "warsh" },
    { label: "قالون عن نافع", value: "qaloon" },
    { label: "مجود", value: "mujawwad" },
    { label: "المصحف المعلم", value: "muallim" },
    { label: "روايات أخرى", value: "other" },
  ];

const RECITERS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const ALL_114_SURAHS = Array.from({ length: 114 }, (_, i) => i + 1);

/** Curated offline fallback reciters with multiple real recitations/riwayat */
export const FALLBACK_RECITERS: Reciter[] = [
  {
    id: 123,
    name: "مشاري راشد العفاسي",
    letter: "م",
    moshaf: {
      id: 12301,
      name: "حفص عن عاصم - مرتل",
      server: "https://server8.mp3quran.net/afs/",
      surahTotal: 114,
      surahList: ALL_114_SURAHS,
    },
    moshafs: [
      {
        id: 12301,
        name: "حفص عن عاصم - مرتل",
        server: "https://server8.mp3quran.net/afs/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
    ],
  },
  {
    id: 102,
    name: "ماهر المعيقلي",
    letter: "م",
    moshaf: {
      id: 10201,
      name: "حفص عن عاصم - مرتل",
      server: "https://server12.mp3quran.net/maher/",
      surahTotal: 114,
      surahList: ALL_114_SURAHS,
    },
    moshafs: [
      {
        id: 10201,
        name: "حفص عن عاصم - مرتل",
        server: "https://server12.mp3quran.net/maher/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
      {
        id: 10202,
        name: "حفص عن عاصم - مجود",
        server: "https://server12.mp3quran.net/maher/Almusshaf-Al-Mojawwad/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
    ],
  },
  {
    id: 51,
    name: "عبد الباسط عبد الصمد",
    letter: "ع",
    moshaf: {
      id: 5101,
      name: "حفص عن عاصم - مرتل",
      server: "https://server7.mp3quran.net/basit/",
      surahTotal: 114,
      surahList: ALL_114_SURAHS,
    },
    moshafs: [
      {
        id: 5101,
        name: "حفص عن عاصم - مرتل",
        server: "https://server7.mp3quran.net/basit/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
      {
        id: 5102,
        name: "حفص عن عاصم - مجود",
        server: "https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
      {
        id: 5103,
        name: "ورش عن نافع - مرتل",
        server: "https://server10.mp3quran.net/basit_warsh/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
    ],
  },
  {
    id: 118,
    name: "محمود خليل الحصري",
    letter: "م",
    moshaf: {
      id: 11801,
      name: "حفص عن عاصم - مرتل",
      server: "https://server13.mp3quran.net/husr/",
      surahTotal: 114,
      surahList: ALL_114_SURAHS,
    },
    moshafs: [
      {
        id: 11801,
        name: "حفص عن عاصم - مرتل",
        server: "https://server13.mp3quran.net/husr/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
      {
        id: 11802,
        name: "حفص عن عاصم - مجود",
        server: "https://server13.mp3quran.net/husr/Almusshaf-Al-Mojawwad/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
      {
        id: 11803,
        name: "ورش عن نافع - مرتل",
        server: "https://server13.mp3quran.net/husr/Rewayat-Warsh-A-n-Nafi/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
      {
        id: 11804,
        name: "قالون عن نافع - مرتل",
        server: "https://server13.mp3quran.net/husr/Rewayat-Qalon-A-n-Nafi/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
    ],
  },
  {
    id: 112,
    name: "محمد صديق المنشاوي",
    letter: "م",
    moshaf: {
      id: 11201,
      name: "حفص عن عاصم - مرتل",
      server: "https://server10.mp3quran.net/minsh/",
      surahTotal: 114,
      surahList: ALL_114_SURAHS,
    },
    moshafs: [
      {
        id: 11201,
        name: "حفص عن عاصم - مرتل",
        server: "https://server10.mp3quran.net/minsh/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
      {
        id: 11202,
        name: "حفص عن عاصم - مجود",
        server: "https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
      {
        id: 11203,
        name: "حفص عن عاصم - المصحف المعلم",
        server: "https://server10.mp3quran.net/minsh/Almusshaf-Al-Mo-lim/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
    ],
  },
  {
    id: 31,
    name: "سعود الشريم",
    letter: "س",
    moshaf: {
      id: 3101,
      name: "حفص عن عاصم - مرتل",
      server: "https://server7.mp3quran.net/shur/",
      surahTotal: 114,
      surahList: ALL_114_SURAHS,
    },
    moshafs: [
      {
        id: 3101,
        name: "حفص عن عاصم - مرتل",
        server: "https://server7.mp3quran.net/shur/",
        surahTotal: 114,
        surahList: ALL_114_SURAHS,
      },
    ],
  },
];

/** Safely returns all available moshafs for a reciter */
export function getReciterMoshafs(reciter: Reciter): ReciterMoshaf[] {
  return reciter.moshafs && reciter.moshafs.length > 0
    ? reciter.moshafs
    : [reciter.moshaf];
}

/** Matches a moshaf name against a RiwayahFilter */
export function matchesRiwayahFilter(
  moshafName: string,
  filter: RiwayahFilter,
): boolean {
  if (filter === "all") return true;
  const n = moshafName;
  if (filter === "hafs") return n.includes("حفص");
  if (filter === "warsh") return n.includes("ورش");
  if (filter === "qaloon") return n.includes("قالون");
  if (filter === "mujawwad") return n.includes("مجود");
  if (filter === "muallim") return n.includes("معلم") || n.includes("المعلم");
  // "other": any riwayah other than Hafs/Warsh/Qaloon (e.g., الدوري، شعبة، السوسي، خلف، البزي، قنبل)
  return (
    !n.includes("حفص") &&
    !n.includes("ورش") &&
    !n.includes("قالون")
  );
}

/** Builds the MP3 URL for a given reciter, surah number (1..114), and optional moshaf */
export function buildSurahAudioUrl(
  reciter: Reciter,
  surahId: number,
  moshaf?: ReciterMoshaf,
): string {
  const target = moshaf ?? reciter.moshaf;
  const base = target.server.endsWith("/")
    ? target.server
    : `${target.server}/`;
  return `${base}${String(surahId).padStart(3, "0")}.mp3`;
}

/**
 * Fetches all Arabic reciters and ALL their available recitations/riwayat from MP3Quran API v3.
 * Uses cache-first (in-memory + AsyncStorage with 7-day TTL) + in-flight deduplication
 * so the app does NOT hit the network on every launch or screen render.
 */
export async function fetchReciters(forceRefresh = false): Promise<Reciter[]> {
  try {
    const list = await cachedFetch<Reciter[]>(
      STORAGE_KEYS.cache.recitersList,
      async () => {
        const res = await fetchWithTimeout(
          API_ENDPOINTS.mp3quran.recitersArabic,
        );
        const json = (await res.json()) as { reciters?: Mp3QuranReciterDto[] };
        const raw = json?.reciters;
        if (!Array.isArray(raw)) {
          throw new Error("Invalid reciters response");
        }

        const parsed: Reciter[] = [];
        for (const r of raw) {
          const rawMoshafs = Array.isArray(r.moshaf) ? r.moshaf : [];
          const validMoshafs: ReciterMoshaf[] = [];

          for (const m of rawMoshafs) {
            const server = String(m?.server ?? "").trim();
            if (!server) continue;

            const surahList = String(m.surah_list ?? "")
              .split(",")
              .map((n: string) => Number(n.trim()))
              .filter((n: number) => n >= 1 && n <= 114);

            validMoshafs.push({
              id: Number(m.id) || Number(r.id),
              name: String(m.name ?? "حفص عن عاصم").trim(),
              server,
              surahTotal: Number(m.surah_total) || surahList.length,
              surahList,
            });
          }

          if (validMoshafs.length === 0) continue;

          // Sort moshafs: most surahs first, preferring Hafs Murattal as primary
          validMoshafs.sort((a, b) => {
            if (b.surahTotal !== a.surahTotal) {
              return b.surahTotal - a.surahTotal;
            }
            const aHafs = a.name.includes("حفص") && a.name.includes("مرتل") ? 1 : 0;
            const bHafs = b.name.includes("حفص") && b.name.includes("مرتل") ? 1 : 0;
            return bHafs - aHafs;
          });

          parsed.push({
            id: Number(r.id),
            name: String(r.name ?? "").trim(),
            letter:
              String(r.letter ?? "").trim() || String(r.name ?? "").charAt(0),
            moshaf: validMoshafs[0],
            moshafs: validMoshafs,
          });
        }

        parsed.sort((a, b) => a.name.localeCompare(b.name, "ar"));
        if (parsed.length === 0) {
          throw new Error("Empty reciters list");
        }
        return parsed;
      },
      { ttlMs: RECITERS_TTL_MS, forceRefresh },
    );

    return list.length > 0 ? list : FALLBACK_RECITERS;
  } catch {
    return FALLBACK_RECITERS;
  }
}
