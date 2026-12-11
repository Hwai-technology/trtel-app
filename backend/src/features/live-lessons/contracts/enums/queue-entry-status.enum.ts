export const QueueEntryStatus = {
  WAITING: "WAITING",
  NOTIFIED: "NOTIFIED",
  ACCEPTED: "ACCEPTED",
  READING: "READING",
  FINISHED: "FINISHED",
  SKIPPED: "SKIPPED",
  LEFT: "LEFT",
} as const;

export type QueueEntryStatus =
  (typeof QueueEntryStatus)[keyof typeof QueueEntryStatus];

export const ACTIVE_TURN_STATUSES: readonly QueueEntryStatus[] = [
  QueueEntryStatus.NOTIFIED,
  QueueEntryStatus.ACCEPTED,
  QueueEntryStatus.READING,
];

export const READING_TURN_STATUSES: readonly QueueEntryStatus[] = [
  QueueEntryStatus.ACCEPTED,
  QueueEntryStatus.READING,
];
