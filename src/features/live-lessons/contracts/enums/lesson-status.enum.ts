export const LessonStatus = {
  SCHEDULED: "SCHEDULED",
  ACTIVE: "ACTIVE",
  PAUSED: "PAUSED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

export type LessonStatus = (typeof LessonStatus)[keyof typeof LessonStatus];

export const ACTIVE_LESSON_STATUSES: readonly LessonStatus[] = [
  LessonStatus.ACTIVE,
  LessonStatus.PAUSED,
];

export const TERMINAL_LESSON_STATUSES: readonly LessonStatus[] = [
  LessonStatus.COMPLETED,
  LessonStatus.CANCELLED,
];
