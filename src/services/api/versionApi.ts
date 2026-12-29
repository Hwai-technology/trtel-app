import Constants from "expo-constants";

import { getApiBaseUrl } from "@/constants/api";
import {
  getDevModeConfig,
  isDevToolsEligible,
  shouldBypassForceUpdate,
} from "@/core/config/devMode";
import { fetchWithTimeout } from "@/services/networkErrors";

const PUBLIC_DOWNLOAD_PAGE = "https://trtel.orivex.eu/download";
const PUBLIC_RELEASE_MANIFEST = "https://trtel.orivex.eu/downloads/release.json";
const GITHUB_RELEASE_MANIFEST =
  "https://github.com/Hwai-technology/trtel-app/releases/download/latest/release.json";

export interface AppVersionPolicy {
  minVersion: string;
  latestVersion: string;
  forceUpdate: boolean;
  updateUrlAndroid: string;
  updateUrlIos: string;
  directApkUrl?: string;
  apkSizeMB?: string | null;
  builtAt?: string | null;
  releaseNotesAr?: string | null;
  releaseNotesEn?: string | null;
  releaseManifestVersion?: string | null;
}

export interface VersionCheckResult {
  currentVersion: string;
  policy: AppVersionPolicy;
  requiresForceUpdate: boolean;
  hasOptionalUpdate: boolean;
}

export function getCurrentAppVersion(): string {
  return Constants.expoConfig?.version ?? "1.0.0";
}

/** Returns -1 if a < b, 0 if equal, 1 if a > b */
export function compareSemver(a: string, b: string): number {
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

function isValidSemver(v: unknown): v is string {
  return typeof v === "string" && /^\d+\.\d+\.\d+$/.test(v.trim());
}

async function fetchPolicyFromHealth(base: string): Promise<AppVersionPolicy | null> {
  try {
    const res = await fetchWithTimeout(`${base}/health?ts=${Date.now()}`, undefined, 5000);
    const json = (await res.json()) as {
      ok?: boolean;
      appVersion?: AppVersionPolicy;
    };
    if (json?.appVersion && isValidSemver(json.appVersion.latestVersion)) {
      return json.appVersion;
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchPolicyFromVersionEndpoint(
  base: string,
): Promise<AppVersionPolicy | null> {
  try {
    const res = await fetchWithTimeout(
      `${base}/app/version?ts=${Date.now()}`,
      undefined,
      5000,
    );
    const policy = (await res.json()) as AppVersionPolicy;
    if (policy && isValidSemver(policy.latestVersion)) {
      return policy;
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchPolicyFromPublicManifest(
  url: string,
): Promise<AppVersionPolicy | null> {
  try {
    const sep = url.includes("?") ? "&" : "?";
    const res = await fetchWithTimeout(`${url}${sep}ts=${Date.now()}`, undefined, 5000);
    const m = (await res.json()) as {
      version?: string;
      minVersion?: string;
      forceUpdate?: boolean;
      sizeMB?: string;
      builtAt?: string;
      releaseNotesAr?: string;
      releaseNotesEn?: string;
    };
    if (!m || !isValidSemver(m.version)) return null;
    return {
      minVersion: isValidSemver(m.minVersion) ? m.minVersion : m.version,
      latestVersion: m.version,
      forceUpdate: true,
      updateUrlAndroid: PUBLIC_DOWNLOAD_PAGE,
      updateUrlIos: PUBLIC_DOWNLOAD_PAGE,
      directApkUrl: "https://trtel.orivex.eu/downloads/tarteel-latest.apk",
      apkSizeMB: m.sizeMB ?? null,
      builtAt: m.builtAt ?? null,
      releaseNotesAr: m.releaseNotesAr ?? null,
      releaseNotesEn: m.releaseNotesEn ?? null,
      releaseManifestVersion: m.version,
    };
  } catch {
    return null;
  }
}

function pickNewestPolicy(
  candidates: (AppVersionPolicy | null)[],
): AppVersionPolicy | null {
  let best: AppVersionPolicy | null = null;
  for (const c of candidates) {
    if (!c) continue;
    if (!best || compareSemver(c.latestVersion, best.latestVersion) > 0) {
      best = c;
    }
  }
  return best;
}

/**
 * Checks /health (which now includes live appVersion), /app/version, and public release manifests,
 * picking the newest published release and strictly blocking older builds whenever a newer version exists.
 */
export async function checkAppVersion(): Promise<VersionCheckResult | null> {
  try {
    // In local dev / QA builds with Dev Bypass enabled, never block testing with a force-update wall
    if (shouldBypassForceUpdate()) {
      return null;
    }

    const base = getApiBaseUrl();
    const isLocalBackend =
      isDevToolsEligible() && getDevModeConfig().apiTarget !== "production";

    const [healthPolicy, versionPolicy, siteManifest] = await Promise.all([
      fetchPolicyFromHealth(base),
      fetchPolicyFromVersionEndpoint(base),
      isLocalBackend
        ? Promise.resolve(null)
        : fetchPolicyFromPublicManifest(PUBLIC_RELEASE_MANIFEST),
    ]);

    let policy = pickNewestPolicy([healthPolicy, versionPolicy, siteManifest]);

    if (!policy && !isLocalBackend) {
      policy = await fetchPolicyFromPublicManifest(GITHUB_RELEASE_MANIFEST);
    }

    if (!policy) return null;

    const currentVersion = getCurrentAppVersion();
    const belowMin = compareSemver(currentVersion, policy.minVersion) < 0;
    const belowLatest = compareSemver(currentVersion, policy.latestVersion) < 0;

    // Strict mandatory enforcement in production builds; local backends respect policy.forceUpdate
    const requiresForceUpdate = isLocalBackend
      ? belowMin && Boolean(policy.forceUpdate)
      : belowMin || belowLatest;

    return {
      currentVersion,
      policy: {
        ...policy,
        forceUpdate: requiresForceUpdate ? true : policy.forceUpdate,
      },
      requiresForceUpdate,
      hasOptionalUpdate: !requiresForceUpdate && belowLatest,
    };
  } catch {
    // Offline or server maintenance — never block offline Quran/Azkar usage
    return null;
  }
}

export async function updateAppVersionPolicyApi(
  token: string,
  payload: {
    minVersion: string;
    latestVersion: string;
    forceUpdate: boolean;
    releaseNotesAr?: string;
    releaseNotesEn?: string;
  },
): Promise<AppVersionPolicy> {
  const base = getApiBaseUrl();
  const res = await fetchWithTimeout(`${base}/admin/app-version`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as AppVersionPolicy;
}
