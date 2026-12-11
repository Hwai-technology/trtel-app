import {
  LessonServerEventType,
  LessonStatus,
  type LessonQueueEntryDto,
  type LessonServerEventEnvelope,
  type LessonSessionSnapshotDto,
  type LessonStatsDto,
} from "@/features/live-lessons/contracts";

function upsertQueueEntry(
  queue: LessonQueueEntryDto[],
  entry: LessonQueueEntryDto,
): LessonQueueEntryDto[] {
  const idx = queue.findIndex((item) => item.id === entry.id);
  if (idx >= 0) {
    const next = [...queue];
    next[idx] = entry;
    return next;
  }
  return [...queue, entry].sort((a, b) => a.queuePosition - b.queuePosition);
}

export function reduceLessonEvent(
  prev: LessonSessionSnapshotDto | null,
  envelope: LessonServerEventEnvelope,
): LessonSessionSnapshotDto | null {
  if (envelope.event === LessonServerEventType.SESSION_STATE_SYNC) {
    return envelope.payload as LessonSessionSnapshotDto;
  }
  if (!prev) return prev;

  const nextSession = {
    ...prev.session,
    sequence: Math.max(prev.session.sequence, envelope.sequence),
  };
  let nextQueue = prev.queue;
  let nextStats: LessonStatsDto = prev.stats;

  const payload = envelope.payload as {
    entry?: LessonQueueEntryDto;
    stats?: LessonStatsDto;
    pausedAt?: number | null;
    endedAt?: number | null;
  };

  if (envelope.event === LessonServerEventType.LESSON_PAUSED) {
    nextSession.status = LessonStatus.PAUSED;
    nextSession.pausedAt = payload.pausedAt ?? Date.now();
  } else if (envelope.event === LessonServerEventType.LESSON_RESUMED) {
    nextSession.status = LessonStatus.ACTIVE;
    nextSession.pausedAt = null;
  } else if (envelope.event === LessonServerEventType.LESSON_COMPLETED) {
    nextSession.status = LessonStatus.COMPLETED;
    nextSession.endedAt = payload.endedAt ?? Date.now();
    nextSession.currentQueueEntryId = null;
    nextSession.currentStudentId = null;
  }

  if (payload.entry) {
    nextQueue = upsertQueueEntry(prev.queue, payload.entry);
    if (
      envelope.event === LessonServerEventType.TURN_ASSIGNED ||
      envelope.event === LessonServerEventType.TURN_NOTIFICATION
    ) {
      nextSession.currentQueueEntryId = payload.entry.id;
      nextSession.currentStudentId = payload.entry.studentId;
    } else if (
      envelope.event === LessonServerEventType.TURN_FINISHED ||
      envelope.event === LessonServerEventType.TURN_SKIPPED
    ) {
      if (nextSession.currentQueueEntryId === payload.entry.id) {
        nextSession.currentQueueEntryId = null;
        nextSession.currentStudentId = null;
      }
    }
  }

  if (payload.stats) {
    nextStats = payload.stats;
  }

  return {
    ...prev,
    session: nextSession,
    queue: nextQueue,
    stats: nextStats,
    serverTime: Date.parse(envelope.occurredAt) || Date.now(),
  };
}
