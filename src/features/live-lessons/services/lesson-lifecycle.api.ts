import {
  LESSON_ROUTES,
  type LessonParticipantRole,
  type LessonSessionDto,
  type LessonSessionSnapshotDto,
  type StartLessonRequestDto,
} from "@/features/live-lessons/contracts";

import { lessonRequest } from "./lesson-http.client";

export async function registerPushTokenApi(
  token: string,
  pushToken: string,
): Promise<void> {
  await lessonRequest<{ registered: boolean }>(
    LESSON_ROUTES.PUSH_TOKEN,
    token,
    { method: "POST", body: { token: pushToken } },
  );
}

export async function fetchMyActiveLessonsApi(
  token: string,
): Promise<LessonSessionDto[]> {
  const data = await lessonRequest<{ sessions: LessonSessionDto[] }>(
    "/lessons/my-active",
    token,
  );
  return Array.isArray(data.sessions) ? data.sessions : [];
}

export async function fetchActiveLessonForCircleApi(
  token: string,
  circleId: string,
): Promise<LessonSessionSnapshotDto | null> {
  const data = await lessonRequest<{
    active: boolean;
    snapshot: LessonSessionSnapshotDto | null;
  }>(`/circles/${encodeURIComponent(circleId)}/active-lesson`, token);
  return data.snapshot ?? null;
}

export async function startLessonApi(
  token: string,
  circleId: string,
  options: StartLessonRequestDto = {},
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/circles/${encodeURIComponent(circleId)}/lessons/start`,
    token,
    { method: "POST", body: options },
  );
  return data.snapshot;
}

export async function fetchLessonSnapshotApi(
  token: string,
  sessionId: string,
): Promise<{
  snapshot: LessonSessionSnapshotDto;
  participantRole: LessonParticipantRole;
}> {
  return lessonRequest<{
    snapshot: LessonSessionSnapshotDto;
    participantRole: LessonParticipantRole;
  }>(`/lessons/${encodeURIComponent(sessionId)}`, token);
}

export async function pauseLessonApi(
  token: string,
  sessionId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/pause`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}

export async function resumeLessonApi(
  token: string,
  sessionId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/resume`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}

export async function endLessonApi(
  token: string,
  sessionId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/end`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}
