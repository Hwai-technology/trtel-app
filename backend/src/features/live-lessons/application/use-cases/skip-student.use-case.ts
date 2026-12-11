import {
  ACTIVE_LESSON_STATUSES,
  ACTIVE_TURN_STATUSES,
  LessonErrorCode,
  LessonServerEventType,
  QueueEntryStatus,
} from "../../contracts/index.js";

import { getDb } from "../../../../core/database/mongo.client.js";
import { toLessonQueueEntryDto } from "../../domain/entities/lesson-queue-entry.entity.js";
import type {
  LessonActor,
  LessonMutationResult,
} from "../../domain/interfaces/lesson-contracts.interface.js";
import {
  LessonNotActiveError,
  LessonNotFoundError,
} from "../../errors/lesson-domain.error.js";
import type { LessonQueueRepository } from "../../infrastructure/repositories/lesson-queue.repository.js";
import type { LessonSessionRepository } from "../../infrastructure/repositories/lesson-session.repository.js";
import type { LessonAuthorizationPolicy } from "../../policies/lesson-authorization.policy.js";
import { createLessonServerEvent } from "../services/lesson-event.factory.js";
import type { LessonSnapshotService } from "../services/lesson-snapshot.service.js";

export class SkipStudentUseCase {
  constructor(
    private readonly sessionRepo: LessonSessionRepository,
    private readonly queueRepo: LessonQueueRepository,
    private readonly authPolicy: LessonAuthorizationPolicy,
    private readonly snapshotService: LessonSnapshotService,
  ) {}

  async execute(
    actor: LessonActor,
    sessionId: string,
    targetStudentId?: string,
  ): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    await this.authPolicy.assertCanManageSession(db, actor, session);

    if (!ACTIVE_LESSON_STATUSES.includes(session.status)) {
      throw new LessonNotActiveError();
    }

    const filter: Record<string, unknown> = targetStudentId
      ? {
          lessonSessionId: sessionId,
          studentId: targetStudentId,
          status: { $in: [QueueEntryStatus.WAITING, ...ACTIVE_TURN_STATUSES] },
        }
      : {
          lessonSessionId: sessionId,
          status: { $in: [...ACTIVE_TURN_STATUSES] },
        };

    const skipped = await this.queueRepo.markEntryStatus(db, filter, {
      status: QueueEntryStatus.SKIPPED,
      finishedAt: Date.now(),
      expiresAt: null,
    });
    if (!skipped) {
      throw new LessonNotFoundError(LessonErrorCode.NO_ACTIVE_TURN);
    }

    const cleared = session.currentQueueEntryId === skipped.id;
    const updatedSession = await this.sessionRepo.bumpSequence(
      db,
      sessionId,
      cleared ? { currentQueueEntryId: null, currentStudentId: null } : {},
    );
    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);

    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          updatedSession.sequence,
          LessonServerEventType.TURN_SKIPPED,
          { entry: toLessonQueueEntryDto(skipped), stats: snapshot.stats },
        ),
      ],
    };
  }
}
