import {
  ACTIVE_LESSON_STATUSES,
  LessonErrorCode,
} from "../../contracts/index.js";
import type { Db } from "mongodb";

import type {
  CircleEntity,
  CircleRequestEntity,
} from "../../../circles/circle.entity.js";
import type { LessonSessionEntity } from "../../domain/entities/lesson-session.entity.js";
import { LessonNotFoundError } from "../../errors/lesson-domain.error.js";

export class LessonSessionRepository {
  async findCircleById(db: Db, circleId: string): Promise<CircleEntity> {
    const circle = await db
      .collection<CircleEntity>("circles")
      .findOne({ id: circleId });
    if (!circle) {
      throw new LessonNotFoundError(LessonErrorCode.CIRCLE_NOT_FOUND);
    }
    return circle;
  }

  async findAcceptedCircleStudents(
    db: Db,
    circleId: string,
  ): Promise<CircleRequestEntity[]> {
    return db
      .collection<CircleRequestEntity>("circle_requests")
      .find({ circleId, status: "accepted" })
      .sort({ requestedAt: 1 })
      .toArray();
  }

  async findSessionById(db: Db, sessionId: string): Promise<LessonSessionEntity> {
    const session = await db
      .collection<LessonSessionEntity>("lesson_sessions")
      .findOne({ id: sessionId });
    if (!session) {
      throw new LessonNotFoundError(LessonErrorCode.SESSION_NOT_FOUND);
    }
    return session;
  }

  async findActiveByCircleId(
    db: Db,
    circleId: string,
  ): Promise<LessonSessionEntity | null> {
    return db.collection<LessonSessionEntity>("lesson_sessions").findOne({
      circleId,
      status: { $in: [...ACTIVE_LESSON_STATUSES] },
    });
  }

  async findActiveByCircleIds(
    db: Db,
    circleIds: string[],
  ): Promise<LessonSessionEntity[]> {
    if (circleIds.length === 0) return [];
    return db
      .collection<LessonSessionEntity>("lesson_sessions")
      .find({
        circleId: { $in: circleIds },
        status: { $in: [...ACTIVE_LESSON_STATUSES] },
      })
      .sort({ startedAt: -1 })
      .limit(20)
      .toArray();
  }

  async insertSession(db: Db, session: LessonSessionEntity): Promise<void> {
    await db.collection<LessonSessionEntity>("lesson_sessions").insertOne(session);
  }

  async bumpSequence(
    db: Db,
    sessionId: string,
    updates: Partial<LessonSessionEntity> = {},
  ): Promise<LessonSessionEntity> {
    const updated = await db
      .collection<LessonSessionEntity>("lesson_sessions")
      .findOneAndUpdate(
        { id: sessionId },
        {
          $inc: { sequence: 1 },
          $set: { ...updates, updatedAt: Date.now() },
        },
        { returnDocument: "after" },
      );
    if (!updated) {
      throw new LessonNotFoundError(LessonErrorCode.SESSION_NOT_FOUND);
    }
    return updated;
  }

  async allocateNextQueuePosition(
    db: Db,
    sessionId: string,
  ): Promise<LessonSessionEntity | null> {
    return db.collection<LessonSessionEntity>("lesson_sessions").findOneAndUpdate(
      { id: sessionId, status: { $in: [...ACTIVE_LESSON_STATUSES] } },
      {
        $inc: { nextQueuePosition: 1, sequence: 1 },
        $set: { updatedAt: Date.now() },
      },
      { returnDocument: "before" },
    );
  }
}
