import {
  LESSON_ROUTES,
  LessonErrorCode,
  type ApiErrorResponse,
  type ApiSuccessResponse,
} from "@/features/live-lessons/contracts";
import { assertSecureGatewayUrl } from "@/services/cloud/security";

export function lessonApiBase(): string {
  return assertSecureGatewayUrl(process.env.EXPO_PUBLIC_MONGO_GATEWAY_URL);
}

export function buildLessonWebSocketUrl(
  sessionId: string,
  token: string,
): string {
  const base = lessonApiBase().replace(/\/+$/, "");
  const wsBase = base.startsWith("https://")
    ? `wss://${base.slice("https://".length)}`
    : base.startsWith("http://")
      ? `ws://${base.slice("http://".length)}`
      : base;
  return `${wsBase}${LESSON_ROUTES.WS_PATH}?sessionId=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`;
}

export async function lessonRequest<TData>(
  path: string,
  token: string,
  options: { method?: "GET" | "POST"; body?: unknown } = {},
): Promise<TData> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);

  try {
    const res = await fetch(`${lessonApiBase()}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const json = (await res.json().catch(() => null)) as
      | ApiSuccessResponse<TData>
      | ApiErrorResponse
      | null;

    if (!res.ok || !json || !json.success) {
      const code =
        json && !json.success && json.error?.code
          ? json.error.code
          : LessonErrorCode.SERVER_ERROR;
      throw new Error(code);
    }

    return json.data;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("errors.timeout");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
