import { Platform } from "react-native";

import { CLOUD_SYNC_CONFIG } from "@/constants/cloud";
import type { CloudCollectionName } from "@/interfaces/shared/cloud-sync.interface";
import { AppNetworkError } from "@/services/networkErrors";

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const LOCAL_DEV_HOSTS = new Set(["localhost", "127.0.0.1", "10.0.2.2"]);

export function getDefaultDevBackendUrl(): string {
  return Platform.OS === "android"
    ? "http://10.0.2.2:4100"
    : "http://localhost:4100";
}

/**
 * Enforces HTTPS-only gateway endpoints in production and blocks accidental exposure of
 * raw MongoDB connection strings (`mongodb://`, `mongodb+srv://`) or
 * embedded URL credentials (`user:pass@`) in the mobile client bundle.
 * In local `__DEV__` mode only, localhost / 10.0.2.2 HTTP is permitted for local Docker testing.
 */
export function assertSecureGatewayUrl(rawUrl?: string): string {
  const trimmed = (
    rawUrl ||
    (__DEV__ ? getDefaultDevBackendUrl() : "")
  ).trim();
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
      __DEV__ &&
      parsed.protocol === "http:" &&
      LOCAL_DEV_HOSTS.has(parsed.hostname);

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
