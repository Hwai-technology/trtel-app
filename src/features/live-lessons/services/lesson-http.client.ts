import { getApiBaseUrl, getWsBaseUrl } from "@/constants/api";
import {
  LESSON_ROUTES,
  LessonErrorCode,
  type ApiErrorResponse,
  type ApiSuccessResponse,
} from "@/features/live-lessons/contracts";
import {
  reportServiceMaintenance,
  reportServiceOffline,
  reportServiceOnline,
} from "@/services/serviceStatusBus";

export function lessonApiBase(): string {
  return getApiBaseUrl();
}

export function buildLessonWebSocketUrl(
  sessionId: string,
  token: string,
): string {
  return `${getWsBaseUrl()}${LESSON_ROUTES.WS_PATH}?sessionId=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`;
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

    if (res.status === 502 || res.status === 503 || res.status === 504) {
      reportServiceMaintenance();
      throw new Error("errors.maintenance");
    }

    const json = (await res.json().catch(() => null)) as
      | ApiSuccessResponse<TData>
      | ApiErrorResponse
      | null;

    if (!res.ok || !json || !json.success) {
      if (res.status < 500) reportServiceOnline();
      const code =
        json && !json.success && json.error?.code
          ? json.error.code
          : LessonErrorCode.SERVER_ERROR;
      throw new Error(code);
    }

    reportServiceOnline();
    return json.data;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("errors.timeout");
    }
    if (
      err instanceof TypeError ||
      (err instanceof Error && /network|failed to fetch/i.test(err.message))
    ) {
      reportServiceOffline();
      throw new Error("errors.networkOffline");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
