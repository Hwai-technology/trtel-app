interface CacheEntry {
  data: unknown;
  savedAt: number;
}

const proxyCache = new Map<string, CacheEntry>();

export async function cachedUpstreamJson(
  cacheKey: string,
  url: string,
  ttlMs: number,
): Promise<unknown> {
  const now = Date.now();
  const hit = proxyCache.get(cacheKey);
  if (hit && now - hit.savedAt < ttlMs) {
    return hit.data;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const upstream = await fetch(url, { signal: controller.signal });
    if (!upstream.ok) {
      throw new Error(`Upstream ${upstream.status}`);
    }
    const data: unknown = await upstream.json();
    proxyCache.set(cacheKey, { data, savedAt: now });
    return data;
  } finally {
    clearTimeout(timer);
  }
}
