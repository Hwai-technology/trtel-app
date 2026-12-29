import { Platform } from "react-native";
import { Directory, File, Paths } from "expo-file-system";

const MUSHAF_DIR_NAME = "mushaf-pages-v1";
const MIN_VALID_IMAGE_BYTES = 4096;

const memoryUriCache = new Map<number, string>();
const inFlightDownloads = new Map<number, Promise<MushafImageResult>>();

export interface MushafImageResult {
  uri: string;
  cachedLocally: boolean;
}

function clampPage(page: number): number {
  return Math.min(604, Math.max(1, Math.floor(page)));
}

function padPage3(page: number): string {
  return String(page).padStart(3, "0");
}

/**
 * Ordered list of verified, crisp 15-line King Fahd Madani Mushaf PNG mirrors.
 * Primary: Quran.com width_1260 transparent calligraphic PNG (matches printed Madani Mushaf).
 */
export function getMushafPageImageMirrors(page: number): readonly string[] {
  const safe = clampPage(page);
  const padded = padPage3(safe);
  return [
    `https://android.quran.com/data/width_1260/page${padded}.png`,
    `https://android.quran.com/data/width_1024/page${padded}.png`,
    `https://cdn.jsdelivr.net/gh/tarekeldeeb/madina_images@w1024/w1024_page${padded}.png`,
    `https://quran.ksu.edu.sa/png_big/${safe}.png`,
  ];
}

function ensureMushafDirectory(): Directory {
  const dir = new Directory(Paths.document, MUSHAF_DIR_NAME);
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

function getLocalPageFile(page: number): File {
  const dir = ensureMushafDirectory();
  return new File(dir, `page-${padPage3(clampPage(page))}.png`);
}

export function getCachedMushafPageUriSync(page: number): string | null {
  const safe = clampPage(page);
  const mem = memoryUriCache.get(safe);
  if (mem) return mem;

  if (Platform.OS === "web") {
    return getMushafPageImageMirrors(safe)[0];
  }

  try {
    const file = getLocalPageFile(safe);
    if (file.exists && (file.size ?? 0) >= MIN_VALID_IMAGE_BYTES) {
      memoryUriCache.set(safe, file.uri);
      return file.uri;
    }
  } catch {
    // Fall through to remote fetch
  }
  return null;
}

/**
 * Resolves a Mushaf page image from permanent local device storage first.
 * If not yet cached, downloads from the fastest working Madani Mushaf mirror
 * and saves it permanently so the page always loads instantly and works offline.
 */
export async function resolveMushafPageImage(
  page: number,
): Promise<MushafImageResult> {
  const safe = clampPage(page);

  if (Platform.OS === "web") {
    return { uri: getMushafPageImageMirrors(safe)[0], cachedLocally: false };
  }

  const cached = getCachedMushafPageUriSync(safe);
  if (cached) {
    return { uri: cached, cachedLocally: true };
  }

  const pending = inFlightDownloads.get(safe);
  if (pending) return pending;

  const task = (async (): Promise<MushafImageResult> => {
    const destination = getLocalPageFile(safe);
    const mirrors = getMushafPageImageMirrors(safe);

    for (const url of mirrors) {
      try {
        const downloaded = await File.downloadFileAsync(url, destination, {
          idempotent: true,
        });
        if (
          downloaded.exists &&
          (downloaded.size ?? 0) >= MIN_VALID_IMAGE_BYTES
        ) {
          memoryUriCache.set(safe, downloaded.uri);
          return { uri: downloaded.uri, cachedLocally: true };
        }
        if (downloaded.exists) {
          downloaded.delete();
        }
      } catch {
        try {
          if (destination.exists) destination.delete();
        } catch {
          // Ignore cleanup errors
        }
      }
    }

    throw new Error("errors.mushafLoadFailed");
  })();

  inFlightDownloads.set(safe, task);
  try {
    return await task;
  } finally {
    inFlightDownloads.delete(safe);
  }
}

/**
 * Quietly pre-caches adjacent Mushaf pages (next 2 + previous 1) in the background
 * so swiping between pages is instant and builds an offline Mushaf automatically.
 */
export function prefetchAdjacentMushafPages(page: number): void {
  if (Platform.OS === "web") return;
  const targets = [page + 1, page - 1, page + 2].filter(
    (p) => p >= 1 && p <= 604,
  );
  for (const target of targets) {
    if (!getCachedMushafPageUriSync(target)) {
      void resolveMushafPageImage(target).catch(() => {});
    }
  }
}

export function getCachedMushafPagesCount(): number {
  if (Platform.OS === "web") return 0;
  try {
    const dir = ensureMushafDirectory();
    const entries = dir.list();
    return entries.filter((item) => item.name.endsWith(".png")).length;
  } catch {
    return memoryUriCache.size;
  }
}
