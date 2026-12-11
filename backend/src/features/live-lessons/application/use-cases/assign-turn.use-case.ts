import {
  LessonErrorCode,
  LessonServerEventType,
  LessonStatus,
  QueueEntryStatus,
} from "../../contracts/index.js";

import { getDb } from "../../../../core/database/mongo.client.js";
import { toLessonQueueEntryDto } from "../../domain/entities/lesson-queue-entry.entity.js";
import type {
  LessonActor,
  LessonMutationResult,
} from "../../domain/interfaces/lesson-contracts.interface.js";
import {
  isMongoDuplicateKeyError,
  LessonNotActiveError,
  LessonNotFoundError,
  TurnAlreadyAssignedError,
} from "../../errors/lesson-domain.error.js";
import type { LessonQueueRepository } from "../../infrastructure/repositories/lesson-queue.repository.js";
import type { LessonSessionRepository } from "../../infrastructure/repositories/lesson-session.repository.js";
import type { LessonAuthorizationPolicy } from "../../policies/lesson-authorization.policy.js";
import { createLessonServerEvent } from "../services/lesson-event.factory.js";
import type { LessonSnapshotService } from "../services/lesson-snapshot.service.js";

export class AssignTurnUseCase {
  constructor(
    private readonly sessionRepo: LessonSessionRepository,
    private readonly queueRepo: LessonQueueRepository,
    private readonly authPolicy: LessonAuthorizationPolicy,
    private readonly snapshotService: LessonSnapshotService,
  ) {}

  async assignNext(
    actor: LessonActor,
    sessionId: string,
    specificStudentId?: string,
  ): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    await this.authPolicy.assertCanManageSession(db, actor, session);

    if (session.status !== LessonStatus.ACTIVE) {
      throw new LessonNotActiveError(LessonErrorCode.SESSION_MUST_BE_ACTIVE);
    }

    const activeTurn = await this.queueRepo.findActiveTurn(db, sessionId);
    if (activeTurn) throw new TurnAlreadyAssignedError();

    const now = Date.now();
    const expiresAt = now + session.turnTimeoutSeconds * 1000;
    const filter: Record<string, unknown> = {
      lessonSessionId: sessionId,
      status: QueueEntryStatus.WAITING,
    };
    if (specificStudentId) filter.studentId = specificStudentId;

    let assigned;
    try {
      assigned = await this.queueRepo.markEntryStatus(
        db,
        filter,
        { status: QueueEntryStatus.NOTIFIED, notifiedAt: now, expiresAt },
        { queuePosition: 1 },
      );
    } catch (err) {
      if (isMongoDuplicateKeyError(err)) throw new TurnAlreadyAssignedError();
      throw err;
    }

    if (!assigned) {
      throw new LessonNotFoundError(LessonErrorCode.NO_WAITING_STUDENTS);
    }

    const updatedSession = await this.sessionRepo.bumpSequence(db, sessionId, {
      currentQueueEntryId: assigned.id,
      currentStudentId: assigned.studentId,
    });
    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);
    const entryDto = toLessonQueueEntryDto(assigned);

    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          updatedSession.sequence,
          LessonServerEventType.TURN_ASSIGNED,
          { entry: entryDto, stats: snapshot.stats },
        ),
        createLessonServerEvent(
          sessionId,
          updatedSession.sequence,
          LessonServerEventType.TURN_NOTIFICATION,
          {
            entry: entryDto,
            studentId: assigned.studentId,
            expiresAt,
            turnTimeoutSeconds: session.turnTimeoutSeconds,
          },
        ),
      ],
      targetStudentId: assigned.studentId,
      notifyStudentIds: [assigned.studentId],
    };
  }

  async renotify(
    actor: LessonActor,
    sessionId: string,
  ): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    await this.authPolicy.assertCanManageSession(db, actor, session);

    if (session.status !== LessonStatus.ACTIVE) {
      throw new LessonNotActiveError(LessonErrorCode.SESSION_MUST_BE_ACTIVE);
    }

    const now = Date.now();
    const expiresAt = now + session.turnTimeoutSeconds * 1000;
    const entry = await this.queueRepo.markEntryStatus(
      db,
      { lessonSessionId: sessionId, status: QueueEntryStatus.NOTIFIED },
      { notifiedAt: now, expiresAt },
    );
    if (!entry) {
      throw new LessonNotFoundError(LessonErrorCode.NO_NOTIFIED_STUDENT);
    }

    const updatedSession = await this.sessionRepo.bumpSequence(db, sessionId);
    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);

    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          updatedSession.sequence,
          LessonServerEventType.TURN_NOTIFICATION,
          {
            entry: toLessonQueueEntryDto(entry),
            studentId: entry.studentId,
            expiresAt,
            turnTimeoutSeconds: session.turnTimeoutSeconds,
            renotified: true,
          },
        ),
      ],
      targetStudentId: entry.studentId,
      notifyStudentIds: [entry.studentId],
    };
  }
}
