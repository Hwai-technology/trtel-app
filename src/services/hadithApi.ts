import type { Locale, TranslationKey } from "@/interfaces/shared/i18n.interface";
import { cachedFetch } from "@/services/apiCache";
import { fetchWithTimeout } from "@/services/networkErrors";

export interface HadithBookMeta {
  id: string;
  arEdition: string;
  enEdition: string;
  titleKey: TranslationKey;
  subtitleKey: TranslationKey;
  totalSections: number;
  tint: string;
  color: string;
}

export interface HadithItem {
  number: number;
  text: string;
}

export interface DorarHadithResult {
  id: string;
  text: string;
}

export const HADITH_BOOKS: HadithBookMeta[] = [
  {
    id: "bukhari",
    arEdition: "ara-bukhari",
    enEdition: "eng-bukhari",
    titleKey: "sunnah.books.bukhari",
    subtitleKey: "sunnah.books.bukhariSub",
    totalSections: 97,
    tint: "#E3F2ED",
    color: "#0B5A4A",
  },
  {
    id: "muslim",
    arEdition: "ara-muslim",
    enEdition: "eng-muslim",
    titleKey: "sunnah.books.muslim",
    subtitleKey: "sunnah.books.muslimSub",
    totalSections: 56,
    tint: "#FAF0D7",
    color: "#8A5A24",
  },
  {
    id: "abudawud",
    arEdition: "ara-abudawud",
    enEdition: "eng-abudawud",
    titleKey: "sunnah.books.abudawud",
    subtitleKey: "sunnah.books.abudawudSub",
    totalSections: 43,
    tint: "#E6F4F1",
    color: "#0E7A66",
  },
  {
    id: "tirmidhi",
    arEdition: "ara-tirmidhi",
    enEdition: "eng-tirmidhi",
    titleKey: "sunnah.books.tirmidhi",
    subtitleKey: "sunnah.books.tirmidhiSub",
    totalSections: 49,
    tint: "#F2ECE1",
    color: "#7C5E2D",
  },
  {
    id: "nasai",
    arEdition: "ara-nasai",
    enEdition: "eng-nasai",
    titleKey: "sunnah.books.nasai",
    subtitleKey: "sunnah.books.nasaiSub",
    totalSections: 51,
    tint: "#E3F2ED",
    color: "#0B5A4A",
  },
  {
    id: "ibnmajah",
    arEdition: "ara-ibnmajah",
    enEdition: "eng-ibnmajah",
    titleKey: "sunnah.books.ibnmajah",
    subtitleKey: "sunnah.books.ibnmajahSub",
    totalSections: 37,
    tint: "#FAF0D7",
    color: "#8A5A24",
  },
  {
    id: "malik",
    arEdition: "ara-malik",
    enEdition: "eng-malik",
    titleKey: "sunnah.books.malik",
    subtitleKey: "sunnah.books.malikSub",
    totalSections: 61,
    tint: "#E6F4F1",
    color: "#0E7A66",
  },
  {
    id: "nawawi",
    arEdition: "ara-nawawi",
    enEdition: "eng-nawawi",
    titleKey: "sunnah.books.nawawi",
    subtitleKey: "sunnah.books.nawawiSub",
    totalSections: 1,
    tint: "#FBF1D9",
    color: "#8A5A24",
  },
  {
    id: "riyadussalihin",
    arEdition: "ara-riyadussalihin",
    enEdition: "eng-riyadussalihin",
    titleKey: "sunnah.books.riyadussalihin",
    subtitleKey: "sunnah.books.riyadussalihinSub",
    totalSections: 20,
    tint: "#E3F2ED",
    color: "#0B5A4A",
  },
];

const HADITH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function getHadithBook(bookId?: string): HadithBookMeta | undefined {
  return HADITH_BOOKS.find((b) => b.id === bookId);
}

/**
 * Fetches a chapter/section of a major Sunnah collection (Arabic or English)
 * from the public Hadith API CDN with 7-day caching.
 */
export async function fetchHadithSection(
  bookId: string,
  sectionNumber: number,
  locale: Locale,
): Promise<{ sectionTitle: string; hadiths: HadithItem[] }> {
  const book = getHadithBook(bookId);
  if (!book) throw new Error("Unknown hadith book");

  const edition = locale === "en" ? book.enEdition : book.arEdition;
  const safeSection = Math.max(1, Math.min(book.totalSections, sectionNumber));
  const cacheKey = `tarteel.cache.hadith:${edition}:s${safeSection}`;

  return cachedFetch(
    cacheKey,
    async () => {
      const url = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${edition}/sections/${safeSection}.min.json`;
      const res = await fetchWithTimeout(url, undefined, 12_000);
      const json = (await res.json()) as {
        metadata?: { section?: Record<string, string> };
        hadiths?: { hadithnumber?: number; text?: string }[];
      };

      const sectionTitle =
        json?.metadata?.section?.[String(safeSection)]?.trim() || "";
      const rawHadiths = Array.isArray(json?.hadiths) ? json.hadiths : [];
      const hadiths: HadithItem[] = rawHadiths
        .filter((h) => typeof h.text === "string" && h.text.trim().length > 0)
        .map((h, idx) => ({
          number: Number(h.hadithnumber) || idx + 1,
          text: String(h.text).trim(),
        }));

      if (hadiths.length === 0) {
        throw new Error("Empty hadith section");
      }

      return { sectionTitle, hadiths };
    },
    { ttlMs: HADITH_TTL_MS },
  );
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>|<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/**
 * Searches authentic Sunnah & grading from Dorar Al-Saniyyah public Hadith encyclopedia API.
 */
export async function searchDorarHadith(
  query: string,
): Promise<DorarHadithResult[]> {
  const q = query.trim();
  if (!q) return [];

  const url = `https://dorar.net/dorar_api.json?skey=${encodeURIComponent(q)}`;
  const res = await fetchWithTimeout(url, undefined, 12_000);
  const json = (await res.json()) as { ahadith?: { result?: string } };
  const rawHtml = json?.ahadith?.result || "";
  if (!rawHtml) return [];

  const blocks = rawHtml
    .split(/--------------+/g)
    .map((chunk) => stripHtml(chunk))
    .filter((t) => t.length > 15)
    .slice(0, 15);

  return blocks.map((text, idx) => ({
    id: `dorar-${idx + 1}`,
    text,
  }));
}
