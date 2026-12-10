import type { CloudCollectionName } from "@/interfaces/shared/cloud-sync.interface";

/**
 * Non-secret technical configuration for MongoDB Atlas Cloud Sync.
 * NEVER store database passwords, API secrets, or raw `mongodb+srv://` URIs here.
 */
export const CLOUD_SYNC_CONFIG = {
  schemaVersion: 1,
  timeoutMs: 12000,
  /** 256 KB maximum JSON payload per collection upload */
  maxPayloadBytes: 256 * 1024,
  allowedCollections: [
    "bookmarks",
    "notes",
    "saved_verses",
    "favorites",
    "downloads_meta",
    "circle_requests",
  ] as readonly CloudCollectionName[],
} as const;
