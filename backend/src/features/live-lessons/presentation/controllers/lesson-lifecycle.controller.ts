import {
  LESSON_LIMITS,
  LessonErrorCode,
} from "../../contracts/index.js";
import type { Request, Response } from "express";

import { cleanSafeString } from "../../../../core/validators/sanitize.validator.js";
import type { LessonSnapshotService } from "../../application/services/lesson-snapshot.service.js";
import type { ManageLessonLifecycleUseCase } from "../../application/use-cases/manage-lesson-lifecycle.use-case.js";
import type { StartLessonUseCase } from "../../application/use-cases/start-lesson.use-case.js";
import type {
  LessonEventPublisher,
  LessonNotificationProvider,
} from "../../domain/interfaces/lesson-contracts.interface.js";
import {
  extractActor,
  handleLessonControllerError,
  sendError,
  sendSuccess,
  validateIdentifier,
  validateStartLessonBody,
} from "../validators/lesson-request.validator.js";

export class LessonLifecycleController {
  constructor(
    private readonly snapshotService: LessonSnapshotService,
    private readonly startUseCase: StartLessonUseCase,
    private readonly lifecycleUseCase: ManageLessonLifecycleUseCase,
    private readonly publisher: LessonEventPublisher,
    private readonly notifications: LessonNotificationProvider,
  ) {}

  registerPushToken = async (req: Request, res: Response) => {
    try {
      const token = cleanSafeString(
        String(req.body?.token ?? ""),
        LESSON_LIMITS.MAX_PUSH_TOKEN_LENGTH,
      );
      if (!token) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      await this.notifications.registerToken(req.user!.id, token);
      return sendSuccess(res, { registered: true });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  getMyActiveLessons = async (req: Request, res: Response) => {
    try {
      const sessions = await this.snapshotService.listActiveForStudent(
        extractActor(req),
      );
      return sendSuccess(res, { sessions });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  getActiveForCircle = async (req: Request, res: Response) => {
    try {
      const circleId = validateIdentifier(req.params.circleId);
      if (!circleId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const snapshot = await this.snapshotService.getActiveForCircle(
        extractActor(req),
        circleId,
      );
      return sendSuccess(res, { active: Boolean(snapshot), snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  startLesson = async (req: Request, res: Response) => {
    try {
      const circleId = validateIdentifier(req.params.circleId);
      if (!circleId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const input = validateStartLessonBody(req.body ?? {});
      const result = await this.startUseCase.execute(
        extractActor(req),
        circleId,
        input,
      );

      this.publisher.broadcastEvents(result.snapshot.session.id, result.events);
      if (result.notifyStudentIds && result.notifyStudentIds.length > 0) {
        const connected = this.publisher.getConnectedUserIds(
          result.snapshot.session.id,
        );
        void this.notifications.notifyOfflineUsers(
          result.notifyStudentIds,
          connected,
          {
            title: result.snapshot.session.circleTitle,
            body: "Live lesson has started. Tap to join the turn queue.",
            data: {
              event: "LESSON_STARTED",
              lessonSessionId: result.snapshot.session.id,
              circleId,
              meetingUrl: result.snapshot.session.meetingUrl,
            },
          },
        );
      }

      return sendSuccess(res, { snapshot: result.snapshot }, 201);
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  getSnapshot = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const data = await this.snapshotService.getAuthorizedSnapshot(
        extractActor(req),
        sessionId,
      );
      return sendSuccess(res, data);
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  pauseLesson = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const result = await this.lifecycleUseCase.pause(
        extractActor(req),
        sessionId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  resumeLesson = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const result = await this.lifecycleUseCase.resume(
        extractActor(req),
        sessionId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  endLesson = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const result = await this.lifecycleUseCase.end(
        extractActor(req),
        sessionId,
      );
      this.publisher.closeRoom(sessionId, result.events);
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };
}
