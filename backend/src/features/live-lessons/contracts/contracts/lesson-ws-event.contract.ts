import type {
  LessonClientEventType,
  LessonServerEventType,
} from "../enums/lesson-event-type.enum.js";
import type { LessonStatus } from "../enums/lesson-status.enum.js";
import type {
  LessonQueueEntryDto,
  LessonSessionDto,
  LessonSessionSnapshotDto,
  LessonStatsDto,
} from "./lesson-dto.contract.js";

export interface LessonServerEventPayloadMap {
  LESSON_STARTED: { session: LessonSessionDto; stats: LessonStatsDto };
  LESSON_PAUSED: { status: LessonStatus; pausedAt: number | null };
  LESSON_RESUMED: { status: LessonStatus };
  QUEUE_UPDATED: { entry: LessonQueueEntryDto; stats: LessonStatsDto };
  TURN_ASSIGNED: { entry: LessonQueueEntryDto; stats: LessonStatsDto };
  TURN_NOTIFICATION: {
    entry: LessonQueueEntryDto;
    studentId: string;
    expiresAt: number;
    turnTimeoutSeconds: number;
    renotified?: boolean;
  };
  TURN_ACCEPTED: { entry: LessonQueueEntryDto };
  TURN_STARTED: { entry: LessonQueueEntryDto; stats: LessonStatsDto };
  TURN_FINISHED: { entry: LessonQueueEntryDto; stats: LessonStatsDto };
  TURN_SKIPPED: { entry: LessonQueueEntryDto; stats: LessonStatsDto };
  LESSON_COMPLETED: {
    status: LessonStatus;
    endedAt: number | null;
    stats: LessonStatsDto;
  };
  SESSION_STATE_SYNC: LessonSessionSnapshotDto;
  ERROR: { code: string };
}

export interface LessonServerEventEnvelope<
  TEvent extends LessonServerEventType = LessonServerEventType,
> {
  eventId: string;
  event: TEvent;
  lessonSessionId: string;
  sequence: number;
  occurredAt: string;
  payload: LessonServerEventPayloadMap[TEvent];
}

export interface LessonClientEventEnvelope {
  event: LessonClientEventType;
}
