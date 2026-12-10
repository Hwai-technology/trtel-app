import { API_ENDPOINTS } from "@/constants/endpoints";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { cachedFetch } from "@/services/apiCache";
import { fetchWithTimeout } from "@/services/networkErrors";

/**
 * Fetches Arabic Tafsir (التفسير الميسّر) for any ayah from AlQuran.cloud API
 * using in-memory + AsyncStorage cache and in-flight deduplication.
 */
export async function fetchAyahTafsir(
  surahId: number,
  ayahNumber: number,
): Promise<string | null> {
  const key = `${STORAGE_KEYS.cache.tafsirPrefix}${surahId}:${ayahNumber}`;

  try {
    return await cachedFetch<string>(key, async () => {
      const res = await fetchWithTimeout(
        API_ENDPOINTS.alquran.ayahTafsirMuyassar(surahId, ayahNumber),
      );
      const json = (await res.json()) as { data?: { text?: unknown } };
      const text = json?.data?.text;
      if (typeof text === "string" && text.trim().length > 0) {
        return text.trim();
      }
      throw new Error("Empty tafsir response");
    });
  } catch {
    return null;
  }
}
