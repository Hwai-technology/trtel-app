/**
 * Dedicated Chapter-Level Quran Recitations Provider — MP3Quran API v3.
 *
 * Provider: MP3Quran API v3 (https://docs.mp3quran.net/)
 * Endpoints:
 *   - GET https://www.mp3quran.net/api/v3/reciters?language=ar
 * Limitations:
 *   - Chapter-level (full surah) MP3 streams only; does not provide verse-by-verse files.
 *   - Each moshaf entry defines its own authoritative `id`, `rewaya_id`, `moshaf_type`, `server`, and `surah_list`.
 * Attribution: Recitation metadata and audio streams provided by MP3Quran.net.
 */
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
import {
  buildVerifiedSurahAudioUrl,
  normalizeMp3QuranReciters,
} from "@/services/recitationIdentity";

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

/** Safely returns all available verified moshafs for a reciter */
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
  return !n.includes("حفص") && !n.includes("ورش") && !n.includes("قالون");
}

/**
 * Builds the verified official MP3Quran URL for a reciter, surah (1..114), and moshaf.
 * Returns null if the surah is not supported by the selected moshaf or if identity is invalid.
 */
export function buildSurahAudioUrl(
  reciter: Reciter,
  surahId: number,
  moshaf?: ReciterMoshaf,
): string | null {
  const target = moshaf ?? reciter.moshaf;
  if (!target || target.reciterId !== reciter.id) return null;
  return buildVerifiedSurahAudioUrl(target, surahId);
}

/**
 * Verifies that a remote MP3 URL is reachable (HTTP 2xx) before committing playback.
 * Uses a fast HEAD request (falling back to a 1-byte Range GET if HEAD returns 405).
 */
export async function verifyAudioUrlReachable(
  url: string,
  signal?: AbortSignal,
): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  const onParentAbort = () => controller.abort();
  signal?.addEventListener("abort", onParentAbort, { once: true });

  try {
    const headRes = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
    });
    if (headRes.ok) return true;
    if (headRes.status === 404 || headRes.status === 410 || headRes.status === 403) {
      return false;
    }
    if (headRes.status === 405 || headRes.status === 501) {
      const rangeRes = await fetch(url, {
        method: "GET",
        headers: { Range: "bytes=0-1" },
        signal: controller.signal,
      });
      return rangeRes.ok || rangeRes.status === 206;
    }
    return false;
  } catch (err) {
    if (signal?.aborted) throw err;
    return false;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onParentAbort);
  }
}

/**
 * Fetches all Arabic reciters and ALL their verified recitations/riwayat from MP3Quran API v3.
 * Never fabricates hardcoded reciter IDs, moshaf IDs, or audio URLs.
 * Uses cache-first (memory + AsyncStorage with 7-day TTL) and throws on total failure when no cache exists.
 */
export async function fetchReciters(forceRefresh = false): Promise<Reciter[]> {
  return cachedFetch<Reciter[]>(
    STORAGE_KEYS.cache.recitersList,
    async () => {
      const res = await fetchWithTimeout(
        API_ENDPOINTS.mp3quran.recitersArabic,
        undefined,
        12_000,
      );
      const json = (await res.json()) as { reciters?: Mp3QuranReciterDto[] };
      const raw = json?.reciters;
      if (!Array.isArray(raw)) {
        throw new Error("Invalid MP3Quran reciters response");
      }

      const normalized = normalizeMp3QuranReciters(raw);
      if (normalized.length === 0) {
        throw new Error("Empty MP3Quran reciters list");
      }
      return normalized;
    },
    { ttlMs: RECITERS_TTL_MS, forceRefresh },
  );
}
