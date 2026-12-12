/**
 * Dedicated Real-Time Recitation Timing Provider.
 *
 * Combines official millisecond-accurate timing endpoints without hardcoding audio URLs:
 * 1. MP3Quran API v3 Ayah Timing (`GET /api/v3/ayat_timing/reads` & `/api/v3/ayat_timing?surah=S&read=R`)
 *    - Matches the exact MP3Quran moshaf `id` or `folder_url` (`moshaf.server`) so timestamps align 1:1
 *      with the actual MP3 stream being played.
 * 2. Quran Foundation API v4 Word Segments (`GET /api/v4/chapter_recitations/{id}/{chapter}?segments=true`)
 *    - Used when playing a Quran.com v4 chapter/verse recitation or when per-word segment timing is requested.
 */
import { API_ENDPOINTS } from "@/constants/endpoints";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import type {
  AyahTimingEntry,
  Reciter,
  ReciterMoshaf,
  SurahTimingData,
  WordTimingSegment,
} from "@/interfaces/quran/audio.interface";
import { cachedFetch } from "@/services/apiCache";
import { fetchWithTimeout } from "@/services/networkErrors";
import { normalizeAudioServerUrl } from "@/services/recitationIdentity";

interface Mp3QuranTimingReadDto {
  id?: number | string;
  name?: string;
  rewaya?: string;
  folder_url?: string;
  soar_count?: number | string;
}

interface Mp3QuranAyahTimingDto {
  ayah?: number | string;
  start_time?: number | string;
  end_time?: number | string;
}

interface QuranComSegmentDto {
  verse_key?: string;
  timestamp_from?: number;
  timestamp_to?: number;
  segments?: number[][];
}

const TIMING_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

interface NormalizedTimingRead {
  id: number;
  folderUrl: string | null;
}

async function fetchMp3QuranTimingReads(): Promise<NormalizedTimingRead[]> {
  return cachedFetch<NormalizedTimingRead[]>(
    STORAGE_KEYS.cache.ayatTimingReads,
    async () => {
      const res = await fetchWithTimeout(
        API_ENDPOINTS.mp3quran.ayatTimingReads,
        undefined,
        10_000,
      );
      const raw = (await res.json()) as Mp3QuranTimingReadDto[];
      if (!Array.isArray(raw)) return [];
      const out: NormalizedTimingRead[] = [];
      for (const item of raw) {
        const id = Number(item?.id);
        if (!Number.isInteger(id) || id <= 0) continue;
        out.push({
          id,
          folderUrl: normalizeAudioServerUrl(String(item?.folder_url ?? "")),
        });
      }
      return out;
    },
    { ttlMs: TIMING_TTL_MS },
  );
}

/**
 * Fetches exact per-ayah millisecond timings from MP3Quran API v3 for a verified (reciter, moshaf, surah).
 * Matches strictly by `moshaf.server` (`folder_url`) or exact `moshaf.id` so timings ALWAYS belong
 * to the exact same recording being played.
 */
export async function fetchSurahTimingsForMoshaf(
  reciter: Reciter,
  moshaf: ReciterMoshaf,
  surahId: number,
): Promise<SurahTimingData | null> {
  try {
    const reads = await fetchMp3QuranTimingReads();
    const targetServer = normalizeAudioServerUrl(moshaf.server);

    const matchedRead =
      (targetServer
        ? reads.find((r) => r.folderUrl === targetServer)
        : undefined) ?? reads.find((r) => r.id === moshaf.id);

    if (!matchedRead) return null;

    const cacheKey = `${STORAGE_KEYS.cache.ayatTimingPrefix}${matchedRead.id}:${surahId}`;
    const ayahs = await cachedFetch<AyahTimingEntry[]>(
      cacheKey,
      async () => {
        const res = await fetchWithTimeout(
          API_ENDPOINTS.mp3quran.ayatTimingBySurah(surahId, matchedRead.id),
          undefined,
          10_000,
        );
        const raw = (await res.json()) as Mp3QuranAyahTimingDto[];
        if (!Array.isArray(raw)) return [];

        const entries: AyahTimingEntry[] = [];
        for (const item of raw) {
          const ayahNumber = Number(item?.ayah);
          const startMs = Number(item?.start_time);
          const endMs = Number(item?.end_time);
          if (
            !Number.isInteger(ayahNumber) ||
            ayahNumber < 1 ||
            !Number.isFinite(startMs) ||
            !Number.isFinite(endMs) ||
            endMs <= startMs
          ) {
            continue;
          }
          entries.push({ ayahNumber, startMs, endMs });
        }

        entries.sort((a, b) => a.startMs - b.startMs);
        return entries;
      },
      { ttlMs: TIMING_TTL_MS },
    );

    if (ayahs.length === 0) return null;
    return {
      surahId,
      reciterId: reciter.id,
      moshafId: moshaf.id,
      source: "mp3quran",
      ayahs,
    };
  } catch {
    return null;
  }
}

/**
 * Parses Quran.com API v4 word-level timing segments for a chapter recitation.
 */
export async function fetchQuranComChapterSegments(
  quranComRecitationId: number,
  surahId: number,
  reciterId: number,
  moshafId: number,
): Promise<SurahTimingData | null> {
  try {
    const cacheKey = `${STORAGE_KEYS.cache.quranComTimingPrefix}${quranComRecitationId}:${surahId}`;
    const ayahs = await cachedFetch<AyahTimingEntry[]>(
      cacheKey,
      async () => {
        const res = await fetchWithTimeout(
          API_ENDPOINTS.quranCom.chapterRecitationWithSegments(
            quranComRecitationId,
            surahId,
          ),
          undefined,
          10_000,
        );
        const json = (await res.json()) as {
          audio_file?: { timestamps?: QuranComSegmentDto[] };
        };
        const list = json?.audio_file?.timestamps;
        if (!Array.isArray(list)) return [];

        const entries: AyahTimingEntry[] = [];
        for (const t of list) {
          const [, ayahStr] = String(t?.verse_key ?? "").split(":");
          const ayahNumber = Number(ayahStr);
          const startMs = Number(t?.timestamp_from);
          const endMs = Number(t?.timestamp_to);
          if (
            !Number.isInteger(ayahNumber) ||
            ayahNumber < 1 ||
            !Number.isFinite(startMs) ||
            !Number.isFinite(endMs) ||
            endMs <= startMs
          ) {
            continue;
          }

          const segments: WordTimingSegment[] = [];
          if (Array.isArray(t.segments)) {
            for (const seg of t.segments) {
              if (!Array.isArray(seg) || seg.length < 3) continue;
              const wordPosition = Number(seg[0]);
              const segStart = Number(seg[1]);
              const segEnd = Number(seg[2]);
              if (
                Number.isInteger(wordPosition) &&
                wordPosition >= 1 &&
                Number.isFinite(segStart) &&
                Number.isFinite(segEnd) &&
                segEnd > segStart
              ) {
                segments.push({
                  wordPosition,
                  startMs: segStart,
                  endMs: segEnd,
                });
              }
            }
            segments.sort((a, b) => a.startMs - b.startMs);
          }

          entries.push({
            ayahNumber,
            startMs,
            endMs,
            ...(segments.length > 0 ? { segments } : {}),
          });
        }

        entries.sort((a, b) => a.startMs - b.startMs);
        return entries;
      },
      { ttlMs: TIMING_TTL_MS },
    );

    if (ayahs.length === 0) return null;
    return {
      surahId,
      reciterId,
      moshafId,
      source: "qurancom",
      ayahs,
    };
  } catch {
    return null;
  }
}
