import type { TranslationKey } from "./i18n.interface";

export type CloudCollectionName =
  | "bookmarks"
  | "notes"
  | "saved_verses"
  | "favorites"
  | "downloads_meta"
  | "circle_requests";

export type CloudSyncStatus = "idle" | "syncing" | "synced" | "error";

export interface CloudSyncEnvelope<T = unknown> {
  schemaVersion: number;
  collection: CloudCollectionName;
  updatedAt: number;
  items: T;
}

export interface CloudSyncResult {
  ok: boolean;
  syncedCollections: CloudCollectionName[];
  syncedAt?: number;
  errorKey?: TranslationKey;
}

export interface CloudUserSnapshot {
  bookmarks: unknown[];
  notes: unknown[];
  savedVerses: unknown[];
  favorites: {
    reciterIds: number[];
    surahIds: number[];
  };
  downloadsMeta: {
    key: string;
    reciterId: number;
    moshafId?: number;
    surahId: number;
    downloadedAt: number;
  }[];
}
