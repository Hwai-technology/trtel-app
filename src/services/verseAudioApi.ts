/**
 * Dedicated Verse-Level Quran Audio Provider — Quran Foundation API v4.
 *
 * Provider: Quran Foundation API v4 (https://api-docs.quran.com/docs/content_apis_versioned/4.0.0/recitations/)
 * Endpoints:
 *   - GET https://api.quran.com/api/v4/resources/recitations?language=ar
 *   - GET https://api.quran.com/api/v4/recitations/{recitation_id}/by_ayah/{verse_key}
 * Purpose:
 *   - Dynamically resolves verse-by-verse audio matching the user's selected reciter and style.
 *   - Never hardcodes reciter IDs, edition slugs, or silent fallbacks to another reciter.
 * Attribution: Verse audio metadata and streams provided by Quran.com / Quran Foundation.
 */
import { API_ENDPOINTS } from "@/constants/endpoints";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import type { Reciter, ReciterMoshaf } from "@/interfaces/quran/audio.interface";
import { cachedFetch } from "@/services/apiCache";
import { fetchWithTimeout } from "@/services/networkErrors";
import { normalizeArabic } from "@/utils/arabic";

export interface QuranComRecitation {
  id: number;
  reciterNameEn: string;
  reciterNameAr: string;
  style: string | null;
}

interface QuranComRecitationDto {
  id?: number;
  reciter_name?: string;
  style?: string | null;
  translated_name?: {
    name?: string;
  };
}

interface QuranComByAyahDto {
  audio_files?: {
    verse_key?: string;
    url?: string;
  }[];
}

const RECITATIONS_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export async function fetchQuranComRecitations(): Promise<
  QuranComRecitation[]
> {
  return cachedFetch<QuranComRecitation[]>(
    STORAGE_KEYS.cache.quranComRecitations,
    async () => {
      const res = await fetchWithTimeout(
        API_ENDPOINTS.quranCom.recitationsList("ar"),
        undefined,
        10_000,
      );
      const json = (await res.json()) as {
        recitations?: QuranComRecitationDto[];
      };
      const raw = json?.recitations;
      if (!Array.isArray(raw)) {
        throw new Error("Invalid Quran.com recitations response");
      }
      const out: QuranComRecitation[] = [];
      for (const item of raw) {
        const id = Number(item?.id);
        if (!Number.isInteger(id) || id <= 0) continue;
        out.push({
          id,
          reciterNameEn: String(item?.reciter_name ?? "").trim(),
          reciterNameAr: String(
            item?.translated_name?.name ?? item?.reciter_name ?? "",
          ).trim(),
          style: item?.style ? String(item.style).trim() : null,
        });
      }
      return out;
    },
    { ttlMs: RECITATIONS_TTL_MS },
  );
}

function tokenizeArabicName(name: string): string[] {
  return normalizeArabic(name)
    .replace(/عبد\s+ال/g, "عبدال")
    .split(/\s+/)
    .filter((tok) => tok.length >= 2);
}

function detectExpectedStyle(moshafName: string): "Mujawwad" | "Muallim" | "Murattal" {
  if (moshafName.includes("مجود")) return "Mujawwad";
  if (moshafName.includes("معلم") || moshafName.includes("المعلم")) return "Muallim";
  return "Murattal";
}

/**
 * Matches a canonical MP3Quran (reciter, moshaf) strictly to a Quran.com v4 recitation entry.
 * Returns null if no verified match exists — NEVER substitutes a different reciter.
 */
export function matchQuranComRecitation(
  quranComList: QuranComRecitation[],
  reciter: Pick<Reciter, "name">,
  moshaf?: Pick<ReciterMoshaf, "name">,
): QuranComRecitation | null {
  const targetTokens = tokenizeArabicName(reciter.name);
  if (targetTokens.length === 0) return null;

  const candidates = quranComList.filter((item) => {
    const candidateTokens = tokenizeArabicName(item.reciterNameAr);
    if (candidateTokens.length === 0) return false;
    // All tokens of the shorter name must appear in the longer name (strict identity match)
    const [shorter, longer] =
      targetTokens.length <= candidateTokens.length
        ? [targetTokens, candidateTokens]
        : [candidateTokens, targetTokens];
    return shorter.every((tok) => longer.includes(tok));
  });

  if (candidates.length === 0) return null;

  const desiredStyle = detectExpectedStyle(moshaf?.name ?? "");
  const exactStyle = candidates.find(
    (c) => (c.style ?? "Murattal").toLowerCase() === desiredStyle.toLowerCase(),
  );
  if (exactStyle) return exactStyle;

  if (desiredStyle === "Murattal") {
    return (
      candidates.find((c) => !c.style || c.style.toLowerCase() === "murattal") ??
      null
    );
  }
  return null;
}

/**
 * Fetches the authoritative verse-level audio URL from Quran.com API v4 for a verified recitationId.
 */
export async function fetchVerseAudioUrl(
  recitationId: number,
  surahId: number,
  ayahNumber: number,
  signal?: AbortSignal,
): Promise<string | null> {
  const verseKey = `${surahId}:${ayahNumber}`;
  const res = await fetchWithTimeout(
    API_ENDPOINTS.quranCom.verseAudioByAyah(recitationId, verseKey),
    { signal },
    10_000,
  );
  const json = (await res.json()) as QuranComByAyahDto;
  const match = json?.audio_files?.find((f) => f.verse_key === verseKey);
  const rawUrl = String(match?.url ?? "").trim();
  if (!rawUrl) return null;

  if (/^https:\/\//i.test(rawUrl)) return rawUrl;
  const cleaned = rawUrl.replace(/^\/+/, "");
  return `${API_ENDPOINTS.quranCom.verseAudioCdnBase}${cleaned}`;
}
