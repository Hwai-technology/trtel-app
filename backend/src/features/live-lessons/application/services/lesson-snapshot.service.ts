import {
  QueueEntryStatus,
  type LessonParticipantRole,
  type LessonSessionDto,
  type LessonSessionSnapshotDto,
} from "../../contracts/index.js";
import type { Db } from "mongodb";

import { getDb } from "../../../../core/database/mongo.client.js";
import type { CircleRequestEntity } from "../../../circles/circle.entity.js";
import { toLessonQueueEntryDto } from "../../domain/entities/lesson-queue-entry.entity.js";
import { toLessonSessionDto } from "../../domain/entities/lesson-session.entity.js";
import type { LessonActor } from "../../domain/interfaces/lesson-contracts.interface.js";
import { StudentNotRegisteredError } from "../../errors/lesson-domain.error.js";
import type { LessonQueueRepository } from "../../infrastructure/repositories/lesson-queue.repository.js";
import type { LessonSessionRepository } from "../../infrastructure/repositories/lesson-session.repository.js";
import type { LessonAuthorizationPolicy } from "../../policies/lesson-authorization.policy.js";

export class LessonSnapshotService {
  constructor(
    private readonly sessionRepo: LessonSessionRepository,
    private readonly queueRepo: LessonQueueRepository,
    private readonly authPolicy: LessonAuthorizationPolicy,
  ) {}

  async buildSnapshot(db: Db, sessionId: string): Promise<LessonSessionSnapshotDto> {
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    const entries = await this.queueRepo.listBySession(db, sessionId);

    let waitingCount = 0;
    let completedCount = 0;
    let skippedCount = 0;

    for (const entry of entries) {
      if (entry.status === QueueEntryStatus.WAITING) waitingCount += 1;
      else if (entry.status === QueueEntryStatus.FINISHED) completedCount += 1;
      else if (entry.status === QueueEntryStatus.SKIPPED) skippedCount += 1;
    }

    return {
      session: toLessonSessionDto(session),
      queue: entries.map(toLessonQueueEntryDto),
      stats: {
        registeredCount: entries.filter((e) => e.status !== QueueEntryStatus.LEFT)
          .length,
        waitingCount,
        completedCount,
        skippedCount,
      },
      serverTime: Date.now(),
    };
  }

  async getActiveForCircle(
    actor: LessonActor,
    circleId: string,
  ): Promise<LessonSessionSnapshotDto | null> {
    const db = await getDb();
    const circle = await this.sessionRepo.findCircleById(db, circleId);
    if (!this.authPolicy.canManageCircle(actor, circle)) {
      const enrolled = await this.authPolicy.isEnrolledStudent(
        db,
        circleId,
        actor.id,
      );
      if (!enrolled) throw new StudentNotRegisteredError();
    }
    const active = await this.sessionRepo.findActiveByCircleId(db, circleId);
    if (!active) return null;
    return this.buildSnapshot(db, active.id);
  }

  async getAuthorizedSnapshot(
    actor: LessonActor,
    sessionId: string,
  ): Promise<{
    snapshot: LessonSessionSnapshotDto;
    participantRole: LessonParticipantRole;
  }> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    const participantRole = await this.authPolicy.resolveParticipantRole(
      db,
      actor,
      session,
    );
    const snapshot = await this.buildSnapshot(db, sessionId);
    return { snapshot, participantRole };
  }

  async listActiveForStudent(actor: LessonActor): Promise<LessonSessionDto[]> {
    const db = await getDb();
    const accepted = await db
      .collection<CircleRequestEntity>("circle_requests")
      .find(
        { userId: actor.id, status: "accepted" },
        { projection: { circleId: 1 } },
      )
      .limit(100)
      .toArray();
    const circleIds = accepted.map((r) => r.circleId);
    const sessions = await this.sessionRepo.findActiveByCircleIds(db, circleIds);
    return sessions.map(toLessonSessionDto);
  }
}
