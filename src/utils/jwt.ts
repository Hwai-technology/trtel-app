function decodeBase64Url(segment: string): string | null {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4;
  const padded =
    padding === 0 ? normalized : normalized + "=".repeat(4 - padding);
  try {
    if (typeof globalThis.atob === "function") {
      return globalThis.atob(padded);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Checks whether a JWT's `exp` claim is already in the past (client-side hygiene only;
 * authoritative verification always happens on the backend).
 */
export function isJwtExpired(token: string | null | undefined, skewSeconds = 30): boolean {
  if (!token) return true;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) return false;
  try {
    const payload = JSON.parse(decoded) as { exp?: unknown };
    if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) {
      return false;
    }
    const nowSec = Math.floor(Date.now() / 1000);
    return payload.exp <= nowSec + skewSeconds;
  } catch {
    return false;
  }
}
