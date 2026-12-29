import fs from "node:fs";
import path from "node:path";
import { Router } from "express";

import type { AppVersionConfigEntity } from "../knowledge/knowledge.entity.js";
import { validateSemver } from "../../core/validators/sanitize.validator.js";
import { getDb } from "../../core/database/mongo.client.js";
import {
  requireAuth,
  requireRole,
} from "../../core/middlewares/auth.middleware.js";

export interface ReleaseManifest {
  version?: string;
  versionCode?: number;
  minVersion?: string;
  forceUpdate?: boolean;
  fileName?: string;
  downloadUrl?: string;
  sizeMB?: string;
  sha256?: string;
  builtAt?: string;
  commit?: string;
  releaseNotesAr?: string;
  releaseNotesEn?: string;
}

export interface ResolvedAppVersionPolicy {
  minVersion: string;
  latestVersion: string;
  forceUpdate: boolean;
  updateUrlAndroid: string;
  updateUrlIos: string;
  directApkUrl: string;
  apkSizeMB: string | null;
  builtAt: string | null;
  releaseNotesAr: string | null;
  releaseNotesEn: string | null;
  releaseManifestVersion: string | null;
}

const DEFAULT_PUBLIC_SITE = (
  process.env.PUBLIC_SITE_URL || "https://trtel.orivex.eu"
).replace(/\/+$/, "");

const DEFAULT_ANDROID_DOWNLOAD_PAGE = `${DEFAULT_PUBLIC_SITE}/download`;
const DEFAULT_ANDROID_DIRECT_APK = `${DEFAULT_PUBLIC_SITE}/downloads/tarteel-latest.apk`;
const DEFAULT_IOS_URL = `${DEFAULT_PUBLIC_SITE}/download`;

const REMOTE_RELEASE_MANIFEST_URL = (
  process.env.REMOTE_RELEASE_MANIFEST_URL ||
  "https://github.com/Hwai-technology/trtel-app/releases/download/latest/release.json"
).trim();

const REMOTE_CACHE_TTL_MS = 60_000;

let cachedManifestPath = "";
let cachedManifestMtime = -1;
let cachedManifestData: ReleaseManifest | null = null;

let cachedRemoteManifest: ReleaseManifest | null = null;
let cachedRemoteFetchedAt = 0;

function compareSemver(a: string, b: string): number {
  const pa = a.split(".").map((n) => Number(n) || 0);
  const pb = b.split(".").map((n) => Number(n) || 0);
  for (let i = 0; i < 3; i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da < db) return -1;
    if (da > db) return 1;
  }
  return 0;
}

function maxSemver(a: string, b: string): string {
  return compareSemver(a, b) >= 0 ? a : b;
}

function resolveManifestPath(): string {
  const configured = process.env.RELEASE_MANIFEST_PATH?.trim();
  if (configured) return configured;

  const candidates = [
    "/app/release/release.json",
    path.resolve(process.cwd(), "../output/release.json"),
    path.resolve(process.cwd(), "output/release.json"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0];
}

function readLocalReleaseManifest(): ReleaseManifest | null {
  try {
    const filePath = resolveManifestPath();
    const stat = fs.statSync(filePath);
    if (
      filePath === cachedManifestPath &&
      stat.mtimeMs === cachedManifestMtime
    ) {
      return cachedManifestData;
    }
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as ReleaseManifest;
    cachedManifestPath = filePath;
    cachedManifestMtime = stat.mtimeMs;
    cachedManifestData = parsed;
    return parsed;
  } catch {
    return null;
  }
}

async function fetchRemoteReleaseManifest(): Promise<ReleaseManifest | null> {
  if (!REMOTE_RELEASE_MANIFEST_URL) return null;
  const now = Date.now();
  if (now - cachedRemoteFetchedAt < REMOTE_CACHE_TTL_MS && cachedRemoteManifest) {
    return cachedRemoteManifest;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const sep = REMOTE_RELEASE_MANIFEST_URL.includes("?") ? "&" : "?";
    const res = await fetch(`${REMOTE_RELEASE_MANIFEST_URL}${sep}ts=${now}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) {
      cachedRemoteFetchedAt = now;
      return cachedRemoteManifest;
    }
    const parsed = (await res.json()) as ReleaseManifest;
    cachedRemoteManifest = parsed;
    cachedRemoteFetchedAt = now;
    return parsed;
  } catch {
    cachedRemoteFetchedAt = now;
    return cachedRemoteManifest;
  } finally {
    clearTimeout(timer);
  }
}

function pickNewestManifest(
  local: ReleaseManifest | null,
  remote: ReleaseManifest | null,
): ReleaseManifest | null {
  if (!local) return remote;
  if (!remote) return local;
  const lv = validateSemver(local.version) ?? "0.0.0";
  const rv = validateSemver(remote.version) ?? "0.0.0";
  return compareSemver(rv, lv) > 0 ? remote : local;
}

function isLegacyPlaceholderStoreUrl(url?: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  return (
    trimmed === "https://play.google.com/store" ||
    trimmed === "https://apps.apple.com"
  );
}

/**
 * Shared live version policy resolver used by both GET /app/version and GET /health.
 * Merges local mounted release.json, remote GitHub Release manifest, and MongoDB app_config,
 * always selecting the newest published version and enforcing mandatory updates for outdated clients.
 */
export async function resolveAppVersionPolicy(): Promise<ResolvedAppVersionPolicy> {
  const db = await getDb();
  const [cfg, remoteManifest] = await Promise.all([
    db
      .collection<AppVersionConfigEntity>("app_config")
      .findOne({ key: "version" }),
    fetchRemoteReleaseManifest(),
  ]);
  const localManifest = readLocalReleaseManifest();
  const manifest = pickNewestManifest(localManifest, remoteManifest);

  const manifestVersion = validateSemver(manifest?.version) ?? null;
  const manifestMinVersion = validateSemver(manifest?.minVersion) ?? null;
  const dbLatest = validateSemver(cfg?.latestVersion) ?? null;
  const dbMin = validateSemver(cfg?.minVersion) ?? null;

  const latestVersion =
    manifestVersion && dbLatest
      ? maxSemver(manifestVersion, dbLatest)
      : (manifestVersion ?? dbLatest ?? "1.0.0");

  const isProd = process.env.NODE_ENV === "production";
  const allowDevForceOverride = process.env.FORCE_UPDATE_ENABLED === "true";

  // In production, enforce the latest published version as mandatory so older builds update.
  // In local dev/testing backends, respect DB config (default non-blocking) so local USB builds work smoothly.
  const baseMinVersion =
    manifestMinVersion && dbMin
      ? maxSemver(manifestMinVersion, dbMin)
      : (dbMin ?? manifestMinVersion ?? "1.0.0");
  const minVersion =
    isProd || allowDevForceOverride
      ? maxSemver(baseMinVersion, latestVersion)
      : (dbMin ?? "1.0.0");
  const forceUpdate =
    isProd || allowDevForceOverride ? true : Boolean(cfg?.forceUpdate);

  const updateUrlAndroid = !isLegacyPlaceholderStoreUrl(cfg?.updateUrlAndroid)
    ? cfg!.updateUrlAndroid
    : DEFAULT_ANDROID_DOWNLOAD_PAGE;

  const updateUrlIos = !isLegacyPlaceholderStoreUrl(cfg?.updateUrlIos)
    ? cfg!.updateUrlIos
    : DEFAULT_IOS_URL;

  const directApkUrl =
    manifest?.downloadUrl && manifest.downloadUrl.startsWith("/")
      ? `${DEFAULT_PUBLIC_SITE}${manifest.downloadUrl}`
      : DEFAULT_ANDROID_DIRECT_APK;

  return {
    minVersion,
    latestVersion,
    forceUpdate,
    updateUrlAndroid,
    updateUrlIos,
    directApkUrl,
    apkSizeMB: manifest?.sizeMB ?? null,
    builtAt: manifest?.builtAt ?? null,
    releaseNotesAr:
      cfg?.releaseNotesAr?.trim() || manifest?.releaseNotesAr || null,
    releaseNotesEn:
      cfg?.releaseNotesEn?.trim() || manifest?.releaseNotesEn || null,
    releaseManifestVersion: manifestVersion,
  };
}

export function createAppVersionRouter(): Router {
  const router = Router();

  router.get("/app/version", async (_req, res) => {
    try {
      const policy = await resolveAppVersionPolicy();
      res.setHeader("Cache-Control", "no-store, max-age=0");
      return res.json(policy);
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.patch(
    "/admin/app-version",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const minVersion = validateSemver(req.body?.minVersion);
        const latestVersion = validateSemver(req.body?.latestVersion);
        if (!minVersion || !latestVersion) {
          return res.status(400).json({ error: "validation.invalidVersion" });
        }
        const forceUpdate = req.body?.forceUpdate !== false;
        const releaseNotesAr =
          typeof req.body?.releaseNotesAr === "string"
            ? req.body.releaseNotesAr.trim().slice(0, 500)
            : undefined;
        const releaseNotesEn =
          typeof req.body?.releaseNotesEn === "string"
            ? req.body.releaseNotesEn.trim().slice(0, 500)
            : undefined;

        const $set: Record<string, unknown> = {
          minVersion,
          latestVersion,
          forceUpdate,
          updatedAt: Date.now(),
        };
        if (releaseNotesAr !== undefined) $set.releaseNotesAr = releaseNotesAr;
        if (releaseNotesEn !== undefined) $set.releaseNotesEn = releaseNotesEn;

        const db = await getDb();
        await db
          .collection<AppVersionConfigEntity>("app_config")
          .findOneAndUpdate(
            { key: "version" },
            { $set },
            { upsert: true, returnDocument: "after" },
          );

        const policy = await resolveAppVersionPolicy();
        return res.json(policy);
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  return router;
}
