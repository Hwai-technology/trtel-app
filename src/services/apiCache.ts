import AsyncStorage from "@react-native-async-storage/async-storage";

import type {
  CachedFetchOptions,
  CacheEnvelope,
} from "@/interfaces/shared/api-cache.interface";

const memoryCache = new Map<string, CacheEnvelope<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

function isEnvelope<T>(val: unknown): val is CacheEnvelope<T> {
  return (
    Boolean(val) &&
    typeof val === "object" &&
    "savedAt" in (val as Record<string, unknown>) &&
    "data" in (val as Record<string, unknown>)
  );
}

/**
 * Cache-first + TTL + in-memory + AsyncStorage + in-flight request deduplication.
 * Prevents redundant/concurrent network requests across the entire app,
 * and falls back to stale cache if offline.
 */
export async function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  options?: CachedFetchOptions,
): Promise<T> {
  const ttlMs = options?.ttlMs;
  const forceRefresh = options?.forceRefresh ?? false;
  const now = Date.now();
  const isFresh = (savedAt: number) =>
    ttlMs === undefined || now - savedAt < ttlMs;

  if (!forceRefresh) {
    // 1. Instant in-memory cache hit
    const mem = memoryCache.get(key) as CacheEnvelope<T> | undefined;
    if (mem && isFresh(mem.savedAt)) {
      return mem.data;
    }

    // 2. Persistent AsyncStorage cache hit
    try {
      const raw = await AsyncStorage.getItem(key);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isEnvelope<T>(parsed)) {
          if (isFresh(parsed.savedAt)) {
            memoryCache.set(key, parsed);
            return parsed.data;
          }
        } else if (ttlMs === undefined) {
          const env: CacheEnvelope<T> = { data: parsed as T, savedAt: now };
          memoryCache.set(key, env);
          return env.data;
        }
      }
    } catch {
      // Ignore corrupt cache entry and refetch
    }
  }

  // 3. Deduplicate concurrent in-flight network requests for the same key
  const existing = inFlight.get(key) as Promise<T> | undefined;
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    try {
      const data = await fetcher();
      const env: CacheEnvelope<T> = { data, savedAt: Date.now() };
      memoryCache.set(key, env);
      void AsyncStorage.setItem(key, JSON.stringify(env)).catch(() => {});
      return data;
    } catch (err) {
      // Fall back to stale cache if network fails
      const mem = memoryCache.get(key) as CacheEnvelope<T> | undefined;
      if (mem) return mem.data;
      try {
        const raw = await AsyncStorage.getItem(key);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isEnvelope<T>(parsed)) {
            memoryCache.set(key, parsed);
            return parsed.data;
          }
          return parsed as T;
        }
      } catch {}
      throw err;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise;
}
