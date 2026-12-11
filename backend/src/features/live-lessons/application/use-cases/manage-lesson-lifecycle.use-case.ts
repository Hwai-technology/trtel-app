import {
  LessonServerEventType,
  LessonStatus,
  TERMINAL_LESSON_STATUSES,
} from "../../contracts/index.js";

import { getDb } from "../../../../core/database/mongo.client.js";
import type {
  LessonActor,
  LessonMutationResult,
} from "../../domain/interfaces/lesson-contracts.interface.js";
import { InvalidQueueTransitionError } from "../../errors/lesson-domain.error.js";
import type { LessonQueueRepository } from "../../infrastructure/repositories/lesson-queue.repository.js";
import type { LessonSessionRepository } from "../../infrastructure/repositories/lesson-session.repository.js";
import type { LessonAuthorizationPolicy } from "../../policies/lesson-authorization.policy.js";
import { createLessonServerEvent } from "../services/lesson-event.factory.js";
import type { LessonSnapshotService } from "../services/lesson-snapshot.service.js";

export class ManageLessonLifecycleUseCase {
  constructor(
    private readonly sessionRepo: LessonSessionRepository,
    private readonly queueRepo: LessonQueueRepository,
    private readonly authPolicy: LessonAuthorizationPolicy,
    private readonly snapshotService: LessonSnapshotService,
  ) {}

  async pause(
    actor: LessonActor,
    sessionId: string,
  ): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    await this.authPolicy.assertCanManageSession(db, actor, session);

    if (session.status === LessonStatus.PAUSED) {
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
      };
    }
    if (session.status !== LessonStatus.ACTIVE) {
      throw new InvalidQueueTransitionError();
    }

    const updated = await this.sessionRepo.bumpSequence(db, sessionId, {
      status: LessonStatus.PAUSED,
      pausedAt: Date.now(),
    });
    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);

    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          updated.sequence,
          LessonServerEventType.LESSON_PAUSED,
          { status: updated.status, pausedAt: updated.pausedAt },
        ),
      ],
    };
  }

  async resume(
    actor: LessonActor,
    sessionId: string,
  ): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    await this.authPolicy.assertCanManageSession(db, actor, session);

    if (session.status === LessonStatus.ACTIVE) {
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
      };
    }
    if (session.status !== LessonStatus.PAUSED) {
      throw new InvalidQueueTransitionError();
    }

    const updated = await this.sessionRepo.bumpSequence(db, sessionId, {
      status: LessonStatus.ACTIVE,
      pausedAt: null,
    });
    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);

    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          updated.sequence,
          LessonServerEventType.LESSON_RESUMED,
          { status: updated.status },
        ),
      ],
    };
  }

  async end(actor: LessonActor, sessionId: string): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    await this.authPolicy.assertCanManageSession(db, actor, session);

    if (TERMINAL_LESSON_STATUSES.includes(session.status)) {
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
        closed: true,
      };
    }

    const now = Date.now();
    await this.queueRepo.finishAllActiveTurns(db, sessionId, now);
    const updated = await this.sessionRepo.bumpSequence(db, sessionId, {
      status: LessonStatus.COMPLETED,
      currentQueueEntryId: null,
      currentStudentId: null,
      endedAt: now,
    });
    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);

    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          updated.sequence,
          LessonServerEventType.LESSON_COMPLETED,
          {
            status: updated.status,
            endedAt: updated.endedAt,
            stats: snapshot.stats,
          },
        ),
      ],
      closed: true,
    };
  }
}
