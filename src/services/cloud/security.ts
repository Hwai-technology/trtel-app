import { Platform } from "react-native";

import { CLOUD_SYNC_CONFIG } from "@/constants/cloud";
import { isDevToolsEligible } from "@/core/config/devMode";
import type { CloudCollectionName } from "@/interfaces/shared/cloud-sync.interface";
import { AppNetworkError } from "@/services/networkErrors";

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const LOCAL_DEV_HOSTS = new Set(["localhost", "127.0.0.1", "10.0.2.2"]);

function isPrivateLanHost(hostname: string): boolean {
  return (
    LOCAL_DEV_HOSTS.has(hostname) ||
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
    /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(hostname)
  );
}

export function getDefaultDevBackendUrl(): string {
  if (Platform.OS === "android") {
    return "http://127.0.0.1:4100";
  }
  if (
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    window.location?.hostname
  ) {
    return `http://${window.location.hostname}:4100`;
  }
  return "http://localhost:4100";
}

/**
 * Enforces HTTPS-only gateway endpoints in production and blocks accidental exposure of
 * raw MongoDB connection strings (`mongodb://`, `mongodb+srv://`) or
 * embedded URL credentials (`user:pass@`) in the mobile client bundle.
 * In local `__DEV__` mode only, localhost / 10.0.2.2 HTTP is permitted for local Docker testing.
 */
export function assertSecureGatewayUrl(rawUrl?: string): string {
  let trimmed = (
    rawUrl ||
    (__DEV__ ? getDefaultDevBackendUrl() : "")
  ).trim();
  if (__DEV__ && Platform.OS === "web" && trimmed.includes("10.0.2.2")) {
    const webHost =
      typeof window !== "undefined" && window.location?.hostname
        ? window.location.hostname
        : "localhost";
    trimmed = trimmed.replace("10.0.2.2", webHost);
  }
  if (!trimmed) {
    throw new AppNetworkError("cloud.notConfigured");
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith("mongodb://") || lower.startsWith("mongodb+srv://")) {
    throw new AppNetworkError("cloud.insecureEndpoint");
  }

  try {
    const parsed = new URL(trimmed);
    const isAllowedDevLocal =
      (__DEV__ || isDevToolsEligible()) &&
      parsed.protocol === "http:" &&
      isPrivateLanHost(parsed.hostname);

    if (
      (parsed.protocol !== "https:" && !isAllowedDevLocal) ||
      parsed.username ||
      parsed.password
    ) {
      throw new AppNetworkError("cloud.insecureEndpoint");
    }
    return trimmed.replace(/\/+$/, "");
  } catch (err) {
    if (err instanceof AppNetworkError) throw err;
    throw new AppNetworkError("cloud.insecureEndpoint");
  }
}

/**
 * Ensures only explicitly allowlisted collections can be synced.
 */
export function assertAllowedCollection(
  collection: string,
): asserts collection is CloudCollectionName {
  if (
    !CLOUD_SYNC_CONFIG.allowedCollections.includes(
      collection as CloudCollectionName,
    )
  ) {
    throw new AppNetworkError("cloud.invalidCollection");
  }
}

/**
 * Recursively sanitizes payloads before uploading to MongoDB Atlas:
 * - Strips prototype-pollution keys (`__proto__`, `constructor`, `prototype`)
 * - Strips MongoDB NoSQL operator keys starting with `$` or containing `.`
 */
export function sanitizeCloudPayload<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeCloudPayload(item)) as unknown as T;
  }
  if (typeof value === "object") {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (
        FORBIDDEN_KEYS.has(key) ||
        key.startsWith("$") ||
        key.includes(".")
      ) {
        continue;
      }
      clean[key] = sanitizeCloudPayload(val);
    }
    return clean as T;
  }
  return value;
}

/**
 * Enforces a strict maximum payload size to prevent DoS / runaway bandwidth usage.
 */
export function assertPayloadWithinLimit(serializedJson: string): void {
  const approxBytes = serializedJson.length * 2;
  if (approxBytes > CLOUD_SYNC_CONFIG.maxPayloadBytes) {
    throw new AppNetworkError("cloud.payloadTooLarge");
  }
}
