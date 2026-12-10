import { Platform } from "react-native";

import { CLOUD_SYNC_CONFIG } from "@/constants/cloud";
import type {
  CloudCollectionName,
  CloudSyncEnvelope,
  CloudSyncResult,
  CloudUserSnapshot,
} from "@/interfaces/shared/cloud-sync.interface";
import { classifyErrorKey, fetchWithTimeout } from "@/services/networkErrors";

import {
  assertAllowedCollection,
  assertPayloadWithinLimit,
  assertSecureGatewayUrl,
  sanitizeCloudPayload,
} from "./security";

function getConfiguredGatewayUrl(): string | undefined {
  return process.env.EXPO_PUBLIC_MONGO_GATEWAY_URL;
}

export function isMongoAtlasConfigured(): boolean {
  try {
    assertSecureGatewayUrl(getConfiguredGatewayUrl());
    return true;
  } catch {
    return false;
  }
}

function buildSecurityHeaders(authToken?: string): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Client-Platform": Platform.OS,
    "X-Schema-Version": String(CLOUD_SYNC_CONFIG.schemaVersion),
    "X-Idempotency-Key": `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  };
  if (authToken && authToken.trim().length > 0) {
    headers.Authorization = `Bearer ${authToken.trim()}`;
  }
  return headers;
}

/**
 * Uploads a single sanitized collection to MongoDB Atlas via a secure HTTPS gateway.
 * Raw MongoDB credentials never live in the mobile client.
 */
export async function uploadCollectionToMongoAtlas<T>(
  collection: CloudCollectionName,
  items: T,
  authToken?: string,
): Promise<void> {
  const baseUrl = assertSecureGatewayUrl(getConfiguredGatewayUrl());
  assertAllowedCollection(collection);

  const envelope: CloudSyncEnvelope<T> = {
    schemaVersion: CLOUD_SYNC_CONFIG.schemaVersion,
    collection,
    updatedAt: Date.now(),
    items: sanitizeCloudPayload(items),
  };

  const body = JSON.stringify(envelope);
  assertPayloadWithinLimit(body);

  await fetchWithTimeout(
    `${baseUrl}/sync/${encodeURIComponent(collection)}`,
    {
      method: "POST",
      headers: buildSecurityHeaders(authToken),
      body,
    },
    CLOUD_SYNC_CONFIG.timeoutMs,
  );
}

/**
 * Fetches a user's synced collection from MongoDB Atlas via the secure HTTPS gateway.
 */
export async function fetchCollectionFromMongoAtlas<T>(
  collection: CloudCollectionName,
  authToken?: string,
): Promise<T | null> {
  const baseUrl = assertSecureGatewayUrl(getConfiguredGatewayUrl());
  assertAllowedCollection(collection);

  const response = await fetchWithTimeout(
    `${baseUrl}/sync/${encodeURIComponent(collection)}`,
    {
      method: "GET",
      headers: buildSecurityHeaders(authToken),
    },
    CLOUD_SYNC_CONFIG.timeoutMs,
  );

  const json = (await response.json()) as Partial<CloudSyncEnvelope<T>>;
  return json.items ?? null;
}

/**
 * Orchestrates a full, sanitized cloud backup of the user's Quran library & preferences
 * to MongoDB Atlas via the configured HTTPS gateway.
 */
export async function syncAllUserDataToMongoAtlas(
  snapshot: CloudUserSnapshot,
  authToken?: string,
): Promise<CloudSyncResult> {
  const targets: { name: CloudCollectionName; data: unknown }[] = [
    { name: "bookmarks", data: snapshot.bookmarks },
    { name: "notes", data: snapshot.notes },
    { name: "saved_verses", data: snapshot.savedVerses },
    { name: "favorites", data: snapshot.favorites },
    { name: "downloads_meta", data: snapshot.downloadsMeta },
  ];

  const syncedCollections: CloudCollectionName[] = [];

  try {
    // Validate gateway once up-front before initiating any uploads
    assertSecureGatewayUrl(getConfiguredGatewayUrl());

    for (const target of targets) {
      await uploadCollectionToMongoAtlas(target.name, target.data, authToken);
      syncedCollections.push(target.name);
    }

    return {
      ok: true,
      syncedCollections,
      syncedAt: Date.now(),
    };
  } catch (err) {
    return {
      ok: false,
      syncedCollections,
      errorKey: classifyErrorKey(err, "cloud.syncFailed"),
    };
  }
}
