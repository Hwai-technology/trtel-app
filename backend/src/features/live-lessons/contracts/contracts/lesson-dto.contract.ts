import type { LessonStatus } from "../enums/lesson-status.enum.js";
import type { QueueEntryStatus } from "../enums/queue-entry-status.enum.js";

export type LessonParticipantRole = "teacher" | "student";

export interface LessonSessionDto {
  id: string;
  circleId: string;
  circleTitle: string;
  teacherId: string;
  teacherName: string;
  status: LessonStatus;
  meetingUrl: string;
  turnTimeoutSeconds: number;
  currentQueueEntryId: string | null;
  currentStudentId: string | null;
  sequence: number;
  startedAt: number | null;
  pausedAt: number | null;
  endedAt: number | null;
}

export interface LessonQueueEntryDto {
  id: string;
  lessonSessionId: string;
  circleId: string;
  studentId: string;
  studentName: string;
  queuePosition: number;
  status: QueueEntryStatus;
  joinedAt: number;
  notifiedAt: number | null;
  acceptedAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
  expiresAt: number | null;
}

export interface LessonStatsDto {
  registeredCount: number;
  waitingCount: number;
  completedCount: number;
  skippedCount: number;
}

export interface LessonSessionSnapshotDto {
  session: LessonSessionDto;
  queue: LessonQueueEntryDto[];
  stats: LessonStatsDto;
  serverTime: number;
}

export interface StartLessonRequestDto {
  meetingUrl?: string;
  turnTimeoutSeconds?: number;
  prepopulateQueue?: boolean;
}

export interface SkipStudentRequestDto {
  studentId?: string;
}

export interface RegisterPushTokenRequestDto {
  token: string;
}

export interface ApiSuccessResponse<TData> {
  success: true;
  data: TData;
  meta: null;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details: null;
  };
}
