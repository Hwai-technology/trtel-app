export interface CacheEnvelope<T> {
  data: T;
  savedAt: number;
}

export interface CachedFetchOptions {
  ttlMs?: number;
  forceRefresh?: boolean;
}
