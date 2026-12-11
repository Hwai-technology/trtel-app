import crypto from "node:crypto";
import type {
  LessonServerEventEnvelope,
  LessonServerEventPayloadMap,
  LessonServerEventType,
} from "../../contracts/index.js";

export function createLessonServerEvent<TEvent extends LessonServerEventType>(
  lessonSessionId: string,
  sequence: number,
  event: TEvent,
  payload: LessonServerEventPayloadMap[TEvent],
): LessonServerEventEnvelope<TEvent> {
  return {
    eventId: crypto.randomUUID(),
    event,
    lessonSessionId,
    sequence,
    occurredAt: new Date().toISOString(),
    payload,
  };
}
