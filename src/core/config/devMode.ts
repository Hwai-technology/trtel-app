import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "@/constants/storageKeys";

export type DevApiTarget = "production" | "local_usb" | "custom";

export interface DevModeConfig {
  apiTarget: DevApiTarget;
  customApiUrl: string;
  bypassForceUpdate: boolean;
}

/**
 * Developer / QA Testing Tools are strictly gated to:
 * - Local debug builds (`__DEV__`)
 * - Internal QA/Preview builds (`EXPO_PUBLIC_ENABLE_QUICK_LOGIN=true` or `EXPO_PUBLIC_ALLOW_DEV_MODE=true`)
 * Never exposed in public store production builds.
 */
export function isDevToolsEligible(): boolean {
  return (
    Boolean(__DEV__) ||
    process.env.EXPO_PUBLIC_ENABLE_QUICK_LOGIN === "true" ||
    process.env.EXPO_PUBLIC_ALLOW_DEV_MODE === "true"
  );
}

export function getLocalUsbBackendUrl(): string {
  if (
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    window.location?.hostname
  ) {
    return `http://${window.location.hostname}:4100`;
  }
  return "http://127.0.0.1:4100";
}

function isForcedLocalBackend(): boolean {
  return process.env.EXPO_PUBLIC_FORCE_LOCAL_BACKEND === "true";
}

function createDefaultDevModeConfig(): DevModeConfig {
  if (isForcedLocalBackend()) {
    return {
      apiTarget: "local_usb",
      customApiUrl: "",
      bypassForceUpdate: true,
    };
  }
  const configured = (process.env.EXPO_PUBLIC_MONGO_GATEWAY_URL || "").trim();
  const isLocalConfigured =
    configured.startsWith("http://127.0.0.1") ||
    configured.startsWith("http://localhost");
  return {
    apiTarget: __DEV__ && (!configured || isLocalConfigured) ? "local_usb" : "production",
    customApiUrl: "",
    bypassForceUpdate: true,
  };
}

let currentConfig: DevModeConfig = createDefaultDevModeConfig();
let hydrated = false;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const listener of listeners) {
    try {
      listener();
    } catch {
      // Ignore subscriber errors
    }
  }
}

export async function hydrateDevModeConfig(): Promise<DevModeConfig> {
  if (!isDevToolsEligible() || isForcedLocalBackend()) {
    if (isForcedLocalBackend()) {
      currentConfig = {
        apiTarget: "local_usb",
        customApiUrl: "",
        bypassForceUpdate: true,
      };
    }
    hydrated = true;
    notifyListeners();
    return currentConfig;
  }
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.settings.devModeConfig);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DevModeConfig>;
      const apiTarget: DevApiTarget =
        parsed.apiTarget === "local_usb" ||
        parsed.apiTarget === "custom" ||
        parsed.apiTarget === "production"
          ? parsed.apiTarget
          : currentConfig.apiTarget;
      currentConfig = {
        apiTarget,
        customApiUrl:
          typeof parsed.customApiUrl === "string" ? parsed.customApiUrl.trim() : "",
        bypassForceUpdate:
          typeof parsed.bypassForceUpdate === "boolean"
            ? parsed.bypassForceUpdate
            : true,
      };
    }
  } catch {
    // Keep safe defaults
  } finally {
    hydrated = true;
    notifyListeners();
  }
  return currentConfig;
}

export function isDevModeHydrated(): boolean {
  return hydrated;
}

export function getDevModeConfig(): DevModeConfig {
  return currentConfig;
}

export async function updateDevModeConfig(
  patch: Partial<DevModeConfig>,
): Promise<DevModeConfig> {
  if (!isDevToolsEligible()) return currentConfig;
  currentConfig = {
    ...currentConfig,
    ...patch,
    customApiUrl:
      patch.customApiUrl !== undefined
        ? patch.customApiUrl.trim()
        : currentConfig.customApiUrl,
  };
  notifyListeners();
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.settings.devModeConfig,
      JSON.stringify(currentConfig),
    );
  } catch {
    // Ignore storage write errors
  }
  return currentConfig;
}

export function subscribeDevModeConfig(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function shouldBypassForceUpdate(): boolean {
  if (!isDevToolsEligible()) return false;
  if (process.env.EXPO_PUBLIC_BYPASS_FORCE_UPDATE === "true") return true;
  return currentConfig.bypassForceUpdate;
}
