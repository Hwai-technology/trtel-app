import type { TranslationKey } from "@/i18n";
import {
  reportServiceMaintenance,
  reportServiceOffline,
  reportServiceOnline,
} from "@/services/serviceStatusBus";

export class AppNetworkError extends Error {
  readonly errorKey: TranslationKey;
  readonly status?: number;

  constructor(errorKey: TranslationKey, message?: string, status?: number) {
    super(message ?? errorKey);
    this.name = "AppNetworkError";
    this.errorKey = errorKey;
    this.status = status;
  }
}

/**
 * Wrapper around `fetch` with automatic timeout via AbortController,
 * global offline/maintenance status reporting, and clean localized error codes.
 */
export async function fetchWithTimeout(
  url: string,
  init?: RequestInit,
  timeoutMs = 12000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });

    if (!response.ok) {
      if (
        response.status === 502 ||
        response.status === 503 ||
        response.status === 504
      ) {
        reportServiceMaintenance();
        throw new AppNetworkError(
          "errors.maintenance",
          `HTTP ${response.status}`,
          response.status,
        );
      }
      if (response.status === 429) {
        throw new AppNetworkError(
          "errors.rateLimited",
          "HTTP 429",
          response.status,
        );
      }
      if (response.status >= 500) {
        throw new AppNetworkError(
          "errors.serverError",
          `HTTP ${response.status}`,
          response.status,
        );
      }
      // Server responded (4xx), so connectivity is healthy
      reportServiceOnline();
      throw new AppNetworkError(
        "errors.serverError",
        `HTTP ${response.status}`,
        response.status,
      );
    }

    reportServiceOnline();
    return response;
  } catch (err) {
    if (err instanceof AppNetworkError) {
      throw err;
    }
    if (err instanceof Error && err.name === "AbortError") {
      throw new AppNetworkError("errors.timeout", "Request timed out");
    }
    reportServiceOffline();
    throw new AppNetworkError(
      "errors.networkOffline",
      err instanceof Error ? err.message : "Network request failed",
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Maps any unknown error to a valid i18n TranslationKey.
 */
export function classifyErrorKey(
  err: unknown,
  fallbackKey: TranslationKey = "errors.unknown",
): TranslationKey {
  if (err instanceof AppNetworkError) {
    return err.errorKey;
  }
  if (err instanceof Error) {
    const msg = err.message.toLowerCase();
    if (
      err.name === "AbortError" ||
      msg.includes("timeout") ||
      msg.includes("timed out")
    ) {
      return "errors.timeout";
    }
    if (
      msg.includes("network") ||
      msg.includes("offline") ||
      msg.includes("failed to fetch") ||
      msg.includes("unable to resolve host") ||
      msg.includes("internet")
    ) {
      return "errors.networkOffline";
    }
  }
  return fallbackKey;
}
