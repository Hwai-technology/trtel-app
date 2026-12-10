import { AZKAR_CATEGORIES } from "@/constants/azkar";
import { API_ENDPOINTS } from "@/constants/endpoints";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { translate } from "@/i18n";
import type { AzkarCategory, Dhikr } from "@/interfaces/azkar/azkar.interface";
import type { Locale, TranslationKey } from "@/interfaces/shared/i18n.interface";
import { cachedFetch } from "@/services/apiCache";
import { fetchWithTimeout } from "@/services/networkErrors";

interface HisnDhikrDto {
  id?: number;
  text?: string;
  count?: number;
}

interface HisnCategoryDto {
  id?: number;
  category?: string;
  array?: HisnDhikrDto[];
}

const ADHKAR_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const CORE_META: Record<
  string,
  { titleKey: TranslationKey; subtitleKey: TranslationKey }
> = {
  morning: {
    titleKey: "azkar.categories.morningTitle",
    subtitleKey: "azkar.categories.morningSubtitle",
  },
  evening: {
    titleKey: "azkar.categories.eveningTitle",
    subtitleKey: "azkar.categories.eveningSubtitle",
  },
  sleep: {
    titleKey: "azkar.categories.sleepTitle",
    subtitleKey: "azkar.categories.sleepSubtitle",
  },
  mosque: {
    titleKey: "azkar.categories.mosqueTitle",
    subtitleKey: "azkar.categories.mosqueSubtitle",
  },
  "after-prayer": {
    titleKey: "azkar.categories.afterPrayerTitle",
    subtitleKey: "azkar.categories.afterPrayerSubtitle",
  },
  wudu: {
    titleKey: "azkar.categories.wuduTitle",
    subtitleKey: "azkar.categories.wuduSubtitle",
  },
  fasting: {
    titleKey: "azkar.categories.fastingTitle",
    subtitleKey: "azkar.categories.fastingSubtitle",
  },
};

function mapCategoryId(arabicTitle: string, fallbackId: number): {
  id: string;
  group: "daily" | "worship";
} {
  if (arabicTitle.includes("الصباح والمساء")) return { id: "morning", group: "daily" };
  if (arabicTitle.includes("النوم")) return { id: "sleep", group: "daily" };
  if (arabicTitle.includes("المسجد")) return { id: "mosque", group: "worship" };
  if (arabicTitle.includes("بعد السلام من الصلاة")) return { id: "after-prayer", group: "worship" };
  if (arabicTitle.includes("الوضوء")) return { id: "wudu", group: "worship" };
  if (arabicTitle.includes("إفطار الصائم") || arabicTitle.includes("الصيام")) {
    return { id: "fasting", group: "worship" };
  }
  return { id: `hisn-${fallbackId}`, group: "worship" };
}

function toAppDhikrs(
  catId: string,
  rawItems: HisnDhikrDto[],
  verifiedSource: string,
): Dhikr[] {
  return rawItems
    .filter((item) => typeof item.text === "string" && item.text.trim().length > 0)
    .map((item, idx) => {
      const text = String(item.text).trim();
      const shortTitle =
        text.length > 36 ? `${text.slice(0, 36).trim()}...` : text;
      return {
        id: `${catId}-${item.id ?? idx + 1}`,
        title: shortTitle,
        text,
        repeat: Math.max(1, Number(item.count) || 1),
        source: verifiedSource,
      };
    });
}

/**
 * Dedicated, provider-isolated Adhkar API service (Hisn al-Muslim).
 * Uses cache-first (in-memory + AsyncStorage with 7-day TTL), request timeout,
 * deduplication, and graceful offline fallback to local categories.
 */
export async function fetchAdhkarCategories(
  forceRefresh = false,
  locale: Locale = "ar",
): Promise<{ categories: AzkarCategory[]; fromFallback: boolean }> {
  const verifiedSource = translate(locale, "azkar.verifiedSource");
  try {
    const categories = await cachedFetch<AzkarCategory[]>(
      `${STORAGE_KEYS.cache.adhkarList}:v2:${locale}`,
      async () => {
        const res = await fetchWithTimeout(
          API_ENDPOINTS.adhkar.hisnAlMuslim,
          undefined,
          12_000,
        );
        const raw = (await res.json()) as HisnCategoryDto[];
        if (!Array.isArray(raw) || raw.length === 0) {
          throw new Error("Invalid Adhkar API response");
        }

        const mapped = new Map<string, AzkarCategory>();
        for (const entry of raw) {
          const title = String(entry.category ?? "").trim();
          const items = Array.isArray(entry.array) ? entry.array : [];
          if (!title || items.length === 0) continue;

          const { id, group } = mapCategoryId(title, Number(entry.id) || mapped.size + 1);
          const dhikrs = toAppDhikrs(id, items, verifiedSource);
          if (dhikrs.length === 0) continue;

          if (!mapped.has(id)) {
            const coreMeta = CORE_META[id];
            mapped.set(id, {
              id,
              title: coreMeta ? translate(locale, coreMeta.titleKey) : title,
              titleKey: coreMeta?.titleKey,
              subtitle: coreMeta
                ? translate(locale, coreMeta.subtitleKey)
                : verifiedSource,
              subtitleKey: coreMeta?.subtitleKey,
              group,
              estimatedMinutes: Math.max(2, Math.ceil(dhikrs.length / 4)),
              dhikrs,
            });
          }
        }

        const morning = mapped.get("morning");
        if (morning && !mapped.has("evening")) {
          mapped.set("evening", {
            ...morning,
            id: "evening",
            title: translate(locale, "azkar.categories.eveningTitle"),
            titleKey: "azkar.categories.eveningTitle",
            subtitle: translate(locale, "azkar.categories.eveningSubtitle"),
            subtitleKey: "azkar.categories.eveningSubtitle",
            dhikrs: morning.dhikrs.map((d) => ({
              ...d,
              id: d.id.replace(/^morning-/, "evening-"),
            })),
          });
        }

        const list = Array.from(mapped.values());
        if (list.length === 0) {
          throw new Error("Empty mapped Adhkar list");
        }
        return list;
      },
      { ttlMs: ADHKAR_TTL_MS, forceRefresh },
    );

    return { categories, fromFallback: false };
  } catch {
    return { categories: AZKAR_CATEGORIES, fromFallback: true };
  }
}
