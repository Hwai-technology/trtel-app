const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SEMVER_REGEX = /^\d+\.\d+\.\d+$/;
const DANGEROUS_TEXT_REGEX =
  /(<script|<\/script|javascript:|onerror=|onload=|\0|\$where|\$ne|\$gt|\$lt|\$regex)/i;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

/**
 * Recursively strips prototype-pollution keys and MongoDB operator keys (`$`, `.`)
 * from any nested object or array to prevent NoSQL injection.
 */
export function deepSanitize<T>(val: T): T {
  if (val === null || val === undefined) return val;
  if (Array.isArray(val)) return val.map((item) => deepSanitize(item)) as unknown as T;
  if (typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k) || k.startsWith("$") || k.includes(".")) {
        continue;
      }
      out[k] = deepSanitize(v);
    }
    return out as T;
  }
  return val;
}

export function cleanSafeString(input: unknown, maxLen = 200): string {
  if (typeof input !== "string") return "";
  return input.replace(/\0/g, "").trim().slice(0, maxLen);
}

export function hasInjectionPattern(input: unknown): boolean {
  if (typeof input !== "string") return false;
  return DANGEROUS_TEXT_REGEX.test(input);
}

export function validateEmail(raw: unknown): string | null {
  const email = cleanSafeString(raw, 160).toLowerCase();
  if (!EMAIL_REGEX.test(email) || hasInjectionPattern(email)) return null;
  return email;
}

export function validatePassword(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  if (raw.length < 6 || raw.length > 128 || raw.includes("\0")) return null;
  return raw;
}

export function validateSemver(raw: unknown): string | null {
  const v = cleanSafeString(raw, 20);
  return SEMVER_REGEX.test(v) ? v : null;
}
