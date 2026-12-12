import { getApiBaseUrl } from "@/constants/api";
import type {
  AuthSession,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "@/interfaces/auth/auth.interface";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { AppNetworkError } from "@/services/networkErrors";
import {
  reportServiceMaintenance,
  reportServiceOffline,
  reportServiceOnline,
} from "@/services/serviceStatusBus";

async function postAuth<T>(path: string, body: unknown): Promise<T> {
  const base = getApiBaseUrl();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(`${base}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const json = (await res.json().catch(() => ({}))) as {
      error?: TranslationKey | { code?: TranslationKey };
    } & T;

    if (!res.ok) {
      if (res.status === 503) {
        reportServiceMaintenance();
        throw new AppNetworkError("errors.maintenance", "HTTP 503", 503);
      }
      if (res.status < 500) {
        reportServiceOnline();
      }
      const errKey =
        typeof json.error === "string"
          ? json.error
          : json.error?.code ?? "errors.serverError";
      throw new AppNetworkError(errKey, `HTTP ${res.status}`, res.status);
    }

    reportServiceOnline();
    return json;
  } catch (err) {
    if (err instanceof AppNetworkError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new AppNetworkError("errors.timeout");
    }
    reportServiceOffline();
    throw new AppNetworkError("errors.networkOffline");
  } finally {
    clearTimeout(timer);
  }
}

export async function loginRequest(payload: LoginPayload): Promise<AuthSession> {
  return postAuth<AuthSession>("/auth/login", payload);
}

export async function registerRequest(
  payload: RegisterPayload,
): Promise<AuthSession> {
  return postAuth<AuthSession>("/auth/register", payload);
}

export async function fetchCurrentUser(token: string): Promise<AuthUser | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const base = getApiBaseUrl();
    const res = await fetch(`${base}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    if (res.status === 503) {
      reportServiceMaintenance();
      return null;
    }
    if (!res.ok) return null;
    reportServiceOnline();
    const json = (await res.json()) as { user?: AuthUser };
    return json.user ?? null;
  } catch {
    reportServiceOffline();
    return null;
  } finally {
    clearTimeout(timer);
  }
}
