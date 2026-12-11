import crypto from "node:crypto";
import {
  LESSON_LIMITS,
  LessonServerEventType,
  LessonStatus,
  QueueEntryStatus,
  type StartLessonRequestDto,
} from "../../contracts/index.js";

import { getDb } from "../../../../core/database/mongo.client.js";
import type { MeetingService } from "../../../../core/meetings/meeting.service.js";
import type { LessonQueueEntryEntity } from "../../domain/entities/lesson-queue-entry.entity.js";
import type { LessonSessionEntity } from "../../domain/entities/lesson-session.entity.js";
import type {
  LessonActor,
  LessonMutationResult,
} from "../../domain/interfaces/lesson-contracts.interface.js";
import {
  isMongoDuplicateKeyError,
  UnauthorizedLessonActionError,
} from "../../errors/lesson-domain.error.js";
import type { LessonQueueRepository } from "../../infrastructure/repositories/lesson-queue.repository.js";
import type { LessonSessionRepository } from "../../infrastructure/repositories/lesson-session.repository.js";
import type { LessonAuthorizationPolicy } from "../../policies/lesson-authorization.policy.js";
import { createLessonServerEvent } from "../services/lesson-event.factory.js";
import type { LessonSnapshotService } from "../services/lesson-snapshot.service.js";

export class StartLessonUseCase {
  constructor(
    private readonly sessionRepo: LessonSessionRepository,
    private readonly queueRepo: LessonQueueRepository,
    private readonly authPolicy: LessonAuthorizationPolicy,
    private readonly snapshotService: LessonSnapshotService,
    private readonly meetingService: MeetingService,
  ) {}

  async execute(
    actor: LessonActor,
    circleId: string,
    input: StartLessonRequestDto = {},
  ): Promise<LessonMutationResult> {
    const db = await getDb();
    const circle = await this.sessionRepo.findCircleById(db, circleId);

    if (!this.authPolicy.canManageCircle(actor, circle)) {
      throw new UnauthorizedLessonActionError();
    }

    const existing = await this.sessionRepo.findActiveByCircleId(db, circleId);
    if (existing) {
      const snapshot = await this.snapshotService.buildSnapshot(db, existing.id);
      return { snapshot, events: [], notifyStudentIds: [] };
    }

    const acceptedStudents = await this.sessionRepo.findAcceptedCircleStudents(
      db,
      circleId,
    );

    const now = Date.now();
    const sessionId = `les_${crypto.randomBytes(6).toString("hex")}`;
    const rawTimeout = Number(input.turnTimeoutSeconds);
    const turnTimeoutSeconds =
      Number.isFinite(rawTimeout) &&
      rawTimeout >= LESSON_LIMITS.MIN_TURN_TIMEOUT_SECONDS &&
      rawTimeout <= LESSON_LIMITS.MAX_TURN_TIMEOUT_SECONDS
        ? Math.round(rawTimeout)
        : LESSON_LIMITS.DEFAULT_TURN_TIMEOUT_SECONDS;

    const { meetingUrl } = this.meetingService.createForSession({
      title: circle.title,
      preferredUrl: input.meetingUrl,
      circleDefaultUrl: circle.meetingUrl,
      maxUrlLength: LESSON_LIMITS.MAX_MEETING_URL_LENGTH,
    });
    const prepopulate = input.prepopulateQueue !== false;
    const initialCount = prepopulate ? acceptedStudents.length : 0;

    const session: LessonSessionEntity = {
      id: sessionId,
      circleId: circle.id,
      circleTitle: circle.title,
      teacherId: actor.id,
      teacherName: actor.name || circle.teacherName,
      status: LessonStatus.ACTIVE,
      meetingUrl,
      turnTimeoutSeconds,
      currentQueueEntryId: null,
      currentStudentId: null,
      nextQueuePosition: initialCount + 1,
      sequence: 1,
      startedAt: now,
      pausedAt: null,
      endedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await this.sessionRepo.insertSession(db, session);
    } catch (err) {
      if (isMongoDuplicateKeyError(err)) {
        const concurrent = await this.sessionRepo.findActiveByCircleId(
          db,
          circleId,
        );
        if (concurrent) {
          const snapshot = await this.snapshotService.buildSnapshot(
            db,
            concurrent.id,
          );
          return { snapshot, events: [], notifyStudentIds: [] };
        }
      }
      throw err;
    }

    if (prepopulate && acceptedStudents.length > 0) {
      const entries: LessonQueueEntryEntity[] = acceptedStudents.map(
        (req, idx) => ({
          id: `q_${crypto.randomBytes(6).toString("hex")}`,
          lessonSessionId: sessionId,
          circleId: circle.id,
          studentId: req.userId,
          studentName: req.userName || req.userEmail,
          queuePosition: idx + 1,
          status: QueueEntryStatus.WAITING,
          joinedAt: now + idx,
          notifiedAt: null,
          acceptedAt: null,
          startedAt: null,
          finishedAt: null,
          expiresAt: null,
        }),
      );
      await this.queueRepo.insertMany(db, entries);
    }

    const snapshot = await this.snapshotService.buildSnapshot(db, sessionId);
    return {
      snapshot,
      events: [
        createLessonServerEvent(
          sessionId,
          session.sequence,
          LessonServerEventType.LESSON_STARTED,
          { session: snapshot.session, stats: snapshot.stats },
        ),
      ],
      notifyStudentIds: acceptedStudents.map((s) => s.userId),
    };
  }
}
