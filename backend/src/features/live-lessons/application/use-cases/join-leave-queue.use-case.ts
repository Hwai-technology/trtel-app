import crypto from "node:crypto";
import {
  ACTIVE_LESSON_STATUSES,
  ACTIVE_TURN_STATUSES,
  LessonServerEventType,
  QueueEntryStatus,
} from "../../contracts/index.js";

import { getDb } from "../../../../core/database/mongo.client.js";
import {
  toLessonQueueEntryDto,
  type LessonQueueEntryEntity,
} from "../../domain/entities/lesson-queue-entry.entity.js";
import type {
  LessonActor,
  LessonMutationResult,
} from "../../domain/interfaces/lesson-contracts.interface.js";
import {
  isMongoDuplicateKeyError,
  LessonNotActiveError,
} from "../../errors/lesson-domain.error.js";
import type { LessonQueueRepository } from "../../infrastructure/repositories/lesson-queue.repository.js";
import type { LessonSessionRepository } from "../../infrastructure/repositories/lesson-session.repository.js";
import type { LessonAuthorizationPolicy } from "../../policies/lesson-authorization.policy.js";
import { createLessonServerEvent } from "../services/lesson-event.factory.js";
import type { LessonSnapshotService } from "../services/lesson-snapshot.service.js";

export class JoinLeaveQueueUseCase {
  constructor(
    private readonly sessionRepo: LessonSessionRepository,
    private readonly queueRepo: LessonQueueRepository,
    private readonly authPolicy: LessonAuthorizationPolicy,
    private readonly snapshotService: LessonSnapshotService,
  ) {}

  async join(actor: LessonActor, sessionId: string): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    if (!ACTIVE_LESSON_STATUSES.includes(session.status)) {
      throw new LessonNotActiveError();
    }

    const role = await this.authPolicy.resolveParticipantRole(db, actor, session);
    if (role === "teacher") {
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
      };
    }

    const existing = await this.queueRepo.findBySessionAndStudent(
      db,
      sessionId,
      actor.id,
    );
    if (existing) {
      if (existing.status === QueueEntryStatus.LEFT) {
        const rejoined = await this.queueRepo.rejoinLeftEntry(db, existing.id);
        const updatedSession = await this.sessionRepo.bumpSequence(db, sessionId);
        const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);
        return {
          snapshot,
          events: rejoined
            ? [
                createLessonServerEvent(
                  sessionId,
                  updatedSession.sequence,
                  LessonServerEventType.QUEUE_UPDATED,
                  {
                    entry: toLessonQueueEntryDto(rejoined),
                    stats: snapshot.stats,
                  },
                ),
              ]
            : [],
        };
      }
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
      };
    }

    const allocated = await this.sessionRepo.allocateNextQueuePosition(
      db,
      sessionId,
    );
    if (!allocated) throw new LessonNotActiveError();

    const entry: LessonQueueEntryEntity = {
      id: `q_${crypto.randomBytes(6).toString("hex")}`,
      lessonSessionId: sessionId,
      circleId: session.circleId,
      studentId: actor.id,
      studentName: actor.name || actor.email,
      queuePosition: allocated.nextQueuePosition,
      status: QueueEntryStatus.WAITING,
      joinedAt: Date.now(),
      notifiedAt: null,
      acceptedAt: null,
      startedAt: null,
      finishedAt: null,
      expiresAt: null,
    };

    try {
      await this.queueRepo.insertOne(db, entry);
    } catch (err) {
      if (isMongoDuplicateKeyError(err)) {
        return {
          snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
          events: [],
        };
      }
      throw err;
    }

    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);
    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          allocated.sequence + 1,
          LessonServerEventType.QUEUE_UPDATED,
          { entry: toLessonQueueEntryDto(entry), stats: snapshot.stats },
        ),
      ],
    };
  }

  async leave(actor: LessonActor, sessionId: string): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    const role = await this.authPolicy.resolveParticipantRole(db, actor, session);
    if (role === "teacher") {
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
      };
    }

    const entry = await this.queueRepo.findBySessionAndStudent(
      db,
      sessionId,
      actor.id,
    );
    if (
      !entry ||
      entry.status === QueueEntryStatus.LEFT ||
      entry.status === QueueEntryStatus.FINISHED
    ) {
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
      };
    }

    const wasActive = ACTIVE_TURN_STATUSES.includes(entry.status);
    const updatedEntry = await this.queueRepo.markEntryStatus(
      db,
      { id: entry.id },
      { status: QueueEntryStatus.LEFT, finishedAt: Date.now(), expiresAt: null },
    );

    const updatedSession = await this.sessionRepo.bumpSequence(
      db,
      sessionId,
      wasActive ? { currentQueueEntryId: null, currentStudentId: null } : {},
    );
    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);

    return {
      snapshot,
      events: updatedEntry
        ? [
            createLessonServerEvent(
              sessionId,
              updatedSession.sequence,
              LessonServerEventType.QUEUE_UPDATED,
              {
                entry: toLessonQueueEntryDto(updatedEntry),
                stats: snapshot.stats,
              },
            ),
          ]
        : [],
    };
  }
}
