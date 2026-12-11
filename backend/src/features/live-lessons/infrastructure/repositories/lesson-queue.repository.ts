import {
  ACTIVE_TURN_STATUSES,
  QueueEntryStatus,
  READING_TURN_STATUSES,
} from "../../contracts/index.js";
import type { Db } from "mongodb";

import type { LessonQueueEntryEntity } from "../../domain/entities/lesson-queue-entry.entity.js";

export class LessonQueueRepository {
  async listBySession(
    db: Db,
    sessionId: string,
  ): Promise<LessonQueueEntryEntity[]> {
    return db
      .collection<LessonQueueEntryEntity>("lesson_queue_entries")
      .find({ lessonSessionId: sessionId })
      .sort({ queuePosition: 1 })
      .toArray();
  }

  async findBySessionAndStudent(
    db: Db,
    sessionId: string,
    studentId: string,
  ): Promise<LessonQueueEntryEntity | null> {
    return db
      .collection<LessonQueueEntryEntity>("lesson_queue_entries")
      .findOne({ lessonSessionId: sessionId, studentId });
  }

  async findActiveTurn(
    db: Db,
    sessionId: string,
  ): Promise<LessonQueueEntryEntity | null> {
    return db.collection<LessonQueueEntryEntity>("lesson_queue_entries").findOne({
      lessonSessionId: sessionId,
      status: { $in: [...ACTIVE_TURN_STATUSES] },
    });
  }

  async findReadingTurn(
    db: Db,
    sessionId: string,
  ): Promise<LessonQueueEntryEntity | null> {
    return db.collection<LessonQueueEntryEntity>("lesson_queue_entries").findOne({
      lessonSessionId: sessionId,
      status: { $in: [...READING_TURN_STATUSES] },
    });
  }

  async insertMany(db: Db, entries: LessonQueueEntryEntity[]): Promise<void> {
    if (entries.length === 0) return;
    await db
      .collection<LessonQueueEntryEntity>("lesson_queue_entries")
      .insertMany(entries, { ordered: false })
      .catch(() => {});
  }

  async insertOne(db: Db, entry: LessonQueueEntryEntity): Promise<void> {
    await db
      .collection<LessonQueueEntryEntity>("lesson_queue_entries")
      .insertOne(entry);
  }

  async rejoinLeftEntry(
    db: Db,
    entryId: string,
  ): Promise<LessonQueueEntryEntity | null> {
    return db
      .collection<LessonQueueEntryEntity>("lesson_queue_entries")
      .findOneAndUpdate(
        { id: entryId, status: QueueEntryStatus.LEFT },
        { $set: { status: QueueEntryStatus.WAITING, joinedAt: Date.now() } },
        { returnDocument: "after" },
      );
  }

  async markEntryStatus(
    db: Db,
    filter: Record<string, unknown>,
    updates: Partial<LessonQueueEntryEntity>,
    sort?: Record<string, 1 | -1>,
  ): Promise<LessonQueueEntryEntity | null> {
    return db
      .collection<LessonQueueEntryEntity>("lesson_queue_entries")
      .findOneAndUpdate(
        filter,
        { $set: updates },
        { sort, returnDocument: "after" },
      );
  }

  async finishAllActiveTurns(db: Db, sessionId: string, now: number): Promise<void> {
    await db.collection<LessonQueueEntryEntity>("lesson_queue_entries").updateMany(
      {
        lessonSessionId: sessionId,
        status: { $in: [...ACTIVE_TURN_STATUSES] },
      },
      {
        $set: {
          status: QueueEntryStatus.FINISHED,
          finishedAt: now,
          expiresAt: null,
        },
      },
    );
  }
}
