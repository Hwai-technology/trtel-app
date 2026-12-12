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

interface ReleaseManifest {
  version?: string;
  minVersion?: string;
  forceUpdate?: boolean;
  fileName?: string;
  downloadUrl?: string;
  sizeMB?: string;
  sha256?: string;
  builtAt?: string;
  releaseNotesAr?: string;
  releaseNotesEn?: string;
}

const DEFAULT_PUBLIC_SITE = (
  process.env.PUBLIC_SITE_URL || "https://trtel.orivex.eu"
).replace(/\/+$/, "");

const DEFAULT_ANDROID_DOWNLOAD_PAGE = `${DEFAULT_PUBLIC_SITE}/download`;
const DEFAULT_ANDROID_DIRECT_APK = `${DEFAULT_PUBLIC_SITE}/downloads/tarteel-latest.apk`;
const DEFAULT_IOS_URL = `${DEFAULT_PUBLIC_SITE}/download`;

let cachedManifestPath = "";
let cachedManifestMtime = -1;
let cachedManifestData: ReleaseManifest | null = null;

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

function readReleaseManifest(): ReleaseManifest | null {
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

function isLegacyPlaceholderStoreUrl(url?: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  return (
    trimmed === "https://play.google.com/store" ||
    trimmed === "https://apps.apple.com"
  );
}

export function createAppVersionRouter(): Router {
  const router = Router();

  router.get("/app/version", async (_req, res) => {
    try {
      const db = await getDb();
      const cfg = await db
        .collection<AppVersionConfigEntity>("app_config")
        .findOne({ key: "version" });
      const manifest = readReleaseManifest();

      const manifestVersion = validateSemver(manifest?.version) ?? null;
      const manifestMinVersion = validateSemver(manifest?.minVersion) ?? null;
      const dbLatest = validateSemver(cfg?.latestVersion) ?? null;
      const dbMin = validateSemver(cfg?.minVersion) ?? null;

      const latestVersion =
        manifestVersion && dbLatest
          ? maxSemver(manifestVersion, dbLatest)
          : (manifestVersion ?? dbLatest ?? "1.0.0");

      const minVersion =
        manifestMinVersion && dbMin
          ? maxSemver(manifestMinVersion, dbMin)
          : (dbMin ?? manifestMinVersion ?? "1.0.0");

      const forceUpdate =
        Boolean(cfg?.forceUpdate) || Boolean(manifest?.forceUpdate);

      const updateUrlAndroid = !isLegacyPlaceholderStoreUrl(
        cfg?.updateUrlAndroid,
      )
        ? cfg!.updateUrlAndroid
        : DEFAULT_ANDROID_DOWNLOAD_PAGE;

      const updateUrlIos = !isLegacyPlaceholderStoreUrl(cfg?.updateUrlIos)
        ? cfg!.updateUrlIos
        : DEFAULT_IOS_URL;

      const directApkUrl =
        manifest?.downloadUrl && manifest.downloadUrl.startsWith("/")
          ? `${DEFAULT_PUBLIC_SITE}${manifest.downloadUrl}`
          : DEFAULT_ANDROID_DIRECT_APK;

      res.setHeader("Cache-Control", "no-store, max-age=0");
      return res.json({
        minVersion,
        latestVersion,
        forceUpdate,
        updateUrlAndroid,
        updateUrlIos,
        directApkUrl,
        apkSizeMB: manifest?.sizeMB ?? null,
        sha256: manifest?.sha256 ?? null,
        builtAt: manifest?.builtAt ?? null,
        releaseNotesAr:
          cfg?.releaseNotesAr?.trim() || manifest?.releaseNotesAr || null,
        releaseNotesEn:
          cfg?.releaseNotesEn?.trim() || manifest?.releaseNotesEn || null,
        releaseManifestVersion: manifestVersion,
      });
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
        const forceUpdate = Boolean(req.body?.forceUpdate);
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
        const updated = await db
          .collection<AppVersionConfigEntity>("app_config")
          .findOneAndUpdate(
            { key: "version" },
            { $set },
            { upsert: true, returnDocument: "after" },
          );

        const manifest = readReleaseManifest();
        return res.json({
          minVersion: updated?.minVersion ?? minVersion,
          latestVersion: updated?.latestVersion ?? latestVersion,
          forceUpdate: Boolean(updated?.forceUpdate),
          updateUrlAndroid: !isLegacyPlaceholderStoreUrl(
            updated?.updateUrlAndroid,
          )
            ? updated!.updateUrlAndroid
            : DEFAULT_ANDROID_DOWNLOAD_PAGE,
          updateUrlIos: !isLegacyPlaceholderStoreUrl(updated?.updateUrlIos)
            ? updated!.updateUrlIos
            : DEFAULT_IOS_URL,
          directApkUrl: DEFAULT_ANDROID_DIRECT_APK,
          releaseNotesAr:
            updated?.releaseNotesAr ?? manifest?.releaseNotesAr ?? null,
          releaseNotesEn:
            updated?.releaseNotesEn ?? manifest?.releaseNotesEn ?? null,
          releaseManifestVersion: validateSemver(manifest?.version) ?? null,
        });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  return router;
}
