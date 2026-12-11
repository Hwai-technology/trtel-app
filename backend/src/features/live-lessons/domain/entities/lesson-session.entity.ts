import type {
  LessonSessionDto,
  LessonStatus,
} from "../../contracts/index.js";

export interface LessonSessionEntity {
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
  nextQueuePosition: number;
  sequence: number;
  startedAt: number | null;
  pausedAt: number | null;
  endedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export function toLessonSessionDto(
  entity: LessonSessionEntity,
): LessonSessionDto {
  return {
    id: entity.id,
    circleId: entity.circleId,
    circleTitle: entity.circleTitle,
    teacherId: entity.teacherId,
    teacherName: entity.teacherName,
    status: entity.status,
    meetingUrl: entity.meetingUrl,
    turnTimeoutSeconds: entity.turnTimeoutSeconds,
    currentQueueEntryId: entity.currentQueueEntryId,
    currentStudentId: entity.currentStudentId,
    sequence: entity.sequence,
    startedAt: entity.startedAt,
    pausedAt: entity.pausedAt,
    endedAt: entity.endedAt,
  };
}
