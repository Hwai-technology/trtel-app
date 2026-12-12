import Constants from "expo-constants";

import { getApiBaseUrl } from "@/constants/api";
import { fetchWithTimeout } from "@/services/networkErrors";

export interface AppVersionPolicy {
  minVersion: string;
  latestVersion: string;
  forceUpdate: boolean;
  updateUrlAndroid: string;
  updateUrlIos: string;
  directApkUrl?: string;
  apkSizeMB?: string | null;
  sha256?: string | null;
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

export async function checkAppVersion(): Promise<VersionCheckResult | null> {
  try {
    const base = getApiBaseUrl();
    const res = await fetchWithTimeout(`${base}/app/version`, undefined, 6000);
    const policy = (await res.json()) as AppVersionPolicy;
    const currentVersion = getCurrentAppVersion();

    const belowMin = compareSemver(currentVersion, policy.minVersion) < 0;
    const belowLatest = compareSemver(currentVersion, policy.latestVersion) < 0;

    return {
      currentVersion,
      policy,
      requiresForceUpdate: belowMin || (policy.forceUpdate && belowLatest),
      hasOptionalUpdate: !belowMin && !policy.forceUpdate && belowLatest,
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
