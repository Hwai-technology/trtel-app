import {
  LessonErrorCode,
  LessonServerEventType,
  LessonStatus,
  QueueEntryStatus,
  READING_TURN_STATUSES,
} from "../../contracts/index.js";

import { getDb } from "../../../../core/database/mongo.client.js";
import { toLessonQueueEntryDto } from "../../domain/entities/lesson-queue-entry.entity.js";
import type {
  LessonActor,
  LessonMutationResult,
} from "../../domain/interfaces/lesson-contracts.interface.js";
import {
  InvalidQueueTransitionError,
  LessonNotActiveError,
  LessonNotFoundError,
  UnauthorizedLessonActionError,
} from "../../errors/lesson-domain.error.js";
import type { LessonQueueRepository } from "../../infrastructure/repositories/lesson-queue.repository.js";
import type { LessonSessionRepository } from "../../infrastructure/repositories/lesson-session.repository.js";
import type { LessonAuthorizationPolicy } from "../../policies/lesson-authorization.policy.js";
import { createLessonServerEvent } from "../services/lesson-event.factory.js";
import type { LessonSnapshotService } from "../services/lesson-snapshot.service.js";

export class StudentTurnUseCase {
  constructor(
    private readonly sessionRepo: LessonSessionRepository,
    private readonly queueRepo: LessonQueueRepository,
    private readonly authPolicy: LessonAuthorizationPolicy,
    private readonly snapshotService: LessonSnapshotService,
  ) {}

  async acceptTurn(
    actor: LessonActor,
    sessionId: string,
  ): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    await this.authPolicy.resolveParticipantRole(db, actor, session);

    if (session.status !== LessonStatus.ACTIVE) {
      throw new LessonNotActiveError(LessonErrorCode.SESSION_MUST_BE_ACTIVE);
    }

    const activeTurn = await this.queueRepo.findActiveTurn(db, sessionId);
    if (!activeTurn) {
      throw new LessonNotFoundError(LessonErrorCode.NO_ACTIVE_TURN);
    }
    if (activeTurn.studentId !== actor.id) {
      throw new UnauthorizedLessonActionError(LessonErrorCode.NOT_YOUR_TURN);
    }

    if (READING_TURN_STATUSES.includes(activeTurn.status)) {
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
      };
    }

    const now = Date.now();
    const updatedEntry = await this.queueRepo.markEntryStatus(
      db,
      {
        id: activeTurn.id,
        studentId: actor.id,
        status: QueueEntryStatus.NOTIFIED,
      },
      {
        status: QueueEntryStatus.READING,
        acceptedAt: now,
        startedAt: now,
        expiresAt: null,
      },
    );

    if (!updatedEntry) {
      throw new InvalidQueueTransitionError(
        LessonErrorCode.TURN_EXPIRED_OR_CHANGED,
      );
    }

    const updatedSession = await this.sessionRepo.bumpSequence(db, sessionId);
    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);
    const entryDto = toLessonQueueEntryDto(updatedEntry);

    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          updatedSession.sequence,
          LessonServerEventType.TURN_ACCEPTED,
          { entry: entryDto },
        ),
        createLessonServerEvent(
          sessionId,
          updatedSession.sequence,
          LessonServerEventType.TURN_STARTED,
          { entry: entryDto, stats: snapshot.stats },
        ),
      ],
    };
  }

  async finishTurn(
    actor: LessonActor,
    sessionId: string,
  ): Promise<LessonMutationResult> {
    const db = await getDb();
    const session = await this.sessionRepo.findSessionById(db, sessionId);
    const role = await this.authPolicy.resolveParticipantRole(db, actor, session);

    const activeTurn = await this.queueRepo.findReadingTurn(db, sessionId);
    if (!activeTurn) {
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
      };
    }

    if (role !== "teacher" && activeTurn.studentId !== actor.id) {
      throw new UnauthorizedLessonActionError(LessonErrorCode.NOT_YOUR_TURN);
    }

    const finished = await this.queueRepo.markEntryStatus(
      db,
      { id: activeTurn.id, status: { $in: [...READING_TURN_STATUSES] } },
      {
        status: QueueEntryStatus.FINISHED,
        finishedAt: Date.now(),
        expiresAt: null,
      },
    );

    if (!finished) {
      return {
        snapshot: await this.snapshotService.buildSnapshot(db, sessionId),
        events: [],
      };
    }

    const updatedSession = await this.sessionRepo.bumpSequence(db, sessionId, {
      currentQueueEntryId: null,
      currentStudentId: null,
    });
    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);

    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          updatedSession.sequence,
          LessonServerEventType.TURN_FINISHED,
          { entry: toLessonQueueEntryDto(finished), stats: snapshot.stats },
        ),
      ],
    };
  }
}
