import type {
  AuthSession,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "@/interfaces/auth/auth.interface";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { assertSecureGatewayUrl } from "@/services/cloud/security";
import { AppNetworkError } from "@/services/networkErrors";

function resolveApiBase(): string {
  return assertSecureGatewayUrl(process.env.EXPO_PUBLIC_MONGO_GATEWAY_URL);
}

async function postAuth<T>(path: string, body: unknown): Promise<T> {
  const base = resolveApiBase();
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
      const errKey =
        typeof json.error === "string"
          ? json.error
          : json.error?.code ?? "errors.serverError";
      throw new AppNetworkError(errKey, `HTTP ${res.status}`, res.status);
    }

    return json;
  } catch (err) {
    if (err instanceof AppNetworkError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new AppNetworkError("errors.timeout");
    }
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
  try {
    const base = resolveApiBase();
    const res = await fetch(`${base}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { user?: AuthUser };
    return json.user ?? null;
  } catch {
    return null;
  }
}
