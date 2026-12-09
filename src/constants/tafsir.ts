import AsyncStorage from "@react-native-async-storage/async-storage";

export const TAFSIR_SOURCE_NAME = "التفسير الميسّر";

const TAFSIR_CACHE_PREFIX = "tarteel:tafsir:v1:";

/**
 * Fetches real Arabic Tafsir (التفسير الميسّر) for any ayah from AlQuran.cloud API
 * and caches it locally in AsyncStorage for offline access.
 */
export async function fetchAyahTafsir(
  surahId: number,
  ayahNumber: number,
): Promise<string | null> {
  const key = `${TAFSIR_CACHE_PREFIX}${surahId}:${ayahNumber}`;

  try {
    const cached = await AsyncStorage.getItem(key);
    if (cached) return cached;
  } catch {}

  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/ayah/${surahId}:${ayahNumber}/ar.muyassar`,
    );
    if (!res.ok) return null;
    const json = await res.json();
    const text = json?.data?.text;
    if (typeof text === "string" && text.trim().length > 0) {
      const cleaned = text.trim();
      void AsyncStorage.setItem(key, cleaned).catch(() => {});
      return cleaned;
    }
  } catch {}

  return null;
}
