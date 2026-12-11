import type { LessonSessionSnapshotDto } from "@/features/live-lessons/contracts";

import { lessonRequest } from "./lesson-http.client";

export async function joinLessonQueueApi(
  token: string,
  sessionId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/join`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}

export async function leaveLessonQueueApi(
  token: string,
  sessionId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/leave`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}

export async function assignNextStudentApi(
  token: string,
  sessionId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/next`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}

export async function selectStudentTurnApi(
  token: string,
  sessionId: string,
  studentId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/select/${encodeURIComponent(studentId)}`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}

export async function renotifyStudentApi(
  token: string,
  sessionId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/renotify`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}

export async function skipCurrentStudentApi(
  token: string,
  sessionId: string,
  studentId?: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/skip`,
    token,
    { method: "POST", body: studentId ? { studentId } : {} },
  );
  return data.snapshot;
}

export async function acceptTurnApi(
  token: string,
  sessionId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/accept-turn`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}

export async function finishTurnApi(
  token: string,
  sessionId: string,
): Promise<LessonSessionSnapshotDto> {
  const data = await lessonRequest<{ snapshot: LessonSessionSnapshotDto }>(
    `/lessons/${encodeURIComponent(sessionId)}/finish-turn`,
    token,
    { method: "POST" },
  );
  return data.snapshot;
}
