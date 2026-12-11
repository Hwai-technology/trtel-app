import type {
  LessonQueueEntryDto,
  QueueEntryStatus,
} from "../../contracts/index.js";

export interface LessonQueueEntryEntity {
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

export function toLessonQueueEntryDto(
  entity: LessonQueueEntryEntity,
): LessonQueueEntryDto {
  return {
    id: entity.id,
    lessonSessionId: entity.lessonSessionId,
    circleId: entity.circleId,
    studentId: entity.studentId,
    studentName: entity.studentName,
    queuePosition: entity.queuePosition,
    status: entity.status,
    joinedAt: entity.joinedAt,
    notifiedAt: entity.notifiedAt,
    acceptedAt: entity.acceptedAt,
    startedAt: entity.startedAt,
    finishedAt: entity.finishedAt,
    expiresAt: entity.expiresAt,
  };
}
