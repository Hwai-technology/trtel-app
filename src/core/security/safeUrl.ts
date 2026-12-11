import { Linking } from "react-native";

/**
 * Validates that an external URL uses strict `https:` with no embedded
 * credentials before opening it via `Linking.openURL`, blocking `javascript:`,
 * `file:`, `intent:`, or other unsafe URI schemes.
 */
export function isSafeHttpsUrl(rawUrl?: string | null): boolean {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return (
      parsed.protocol === "https:" &&
      !parsed.username &&
      !parsed.password &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

export async function openSafeHttpsUrl(rawUrl?: string | null): Promise<boolean> {
  if (!isSafeHttpsUrl(rawUrl)) return false;
  try {
    await Linking.openURL(rawUrl!.trim());
    return true;
  } catch {
    return false;
  }
}
