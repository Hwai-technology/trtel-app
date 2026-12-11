import { LessonErrorCode } from "../../contracts/index.js";
import type { Request, Response } from "express";

import type { AssignTurnUseCase } from "../../application/use-cases/assign-turn.use-case.js";
import type { JoinLeaveQueueUseCase } from "../../application/use-cases/join-leave-queue.use-case.js";
import type { SkipStudentUseCase } from "../../application/use-cases/skip-student.use-case.js";
import type { StudentTurnUseCase } from "../../application/use-cases/student-turn.use-case.js";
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
} from "../validators/lesson-request.validator.js";

export class LessonTurnController {
  constructor(
    private readonly joinLeaveUseCase: JoinLeaveQueueUseCase,
    private readonly assignTurnUseCase: AssignTurnUseCase,
    private readonly skipStudentUseCase: SkipStudentUseCase,
    private readonly studentTurnUseCase: StudentTurnUseCase,
    private readonly publisher: LessonEventPublisher,
    private readonly notifications: LessonNotificationProvider,
  ) {}

  joinQueue = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const result = await this.joinLeaveUseCase.join(
        extractActor(req),
        sessionId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  leaveQueue = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const result = await this.joinLeaveUseCase.leave(
        extractActor(req),
        sessionId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  assignNext = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const result = await this.assignTurnUseCase.assignNext(
        extractActor(req),
        sessionId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      this.notifyTargetIfOffline(
        sessionId,
        result.snapshot.session.circleTitle,
        result.targetStudentId,
      );
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  selectStudent = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      const studentId = validateIdentifier(req.params.studentId);
      if (!sessionId || !studentId) {
        return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      }
      const result = await this.assignTurnUseCase.assignNext(
        extractActor(req),
        sessionId,
        studentId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      this.notifyTargetIfOffline(
        sessionId,
        result.snapshot.session.circleTitle,
        result.targetStudentId,
      );
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  renotifyCurrent = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const result = await this.assignTurnUseCase.renotify(
        extractActor(req),
        sessionId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      this.notifyTargetIfOffline(
        sessionId,
        result.snapshot.session.circleTitle,
        result.targetStudentId,
      );
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  skipStudent = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const targetStudentId =
        typeof req.body?.studentId === "string"
          ? validateIdentifier(req.body.studentId) ?? undefined
          : undefined;
      const result = await this.skipStudentUseCase.execute(
        extractActor(req),
        sessionId,
        targetStudentId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  acceptTurn = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const result = await this.studentTurnUseCase.acceptTurn(
        extractActor(req),
        sessionId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  finishTurn = async (req: Request, res: Response) => {
    try {
      const sessionId = validateIdentifier(req.params.sessionId);
      if (!sessionId) return sendError(res, 400, LessonErrorCode.INVALID_INPUT);
      const result = await this.studentTurnUseCase.finishTurn(
        extractActor(req),
        sessionId,
      );
      this.publisher.broadcastEvents(sessionId, result.events);
      return sendSuccess(res, { snapshot: result.snapshot });
    } catch (err) {
      return handleLessonControllerError(res, err);
    }
  };

  private notifyTargetIfOffline(
    sessionId: string,
    circleTitle: string,
    targetStudentId?: string,
  ): void {
    if (!targetStudentId) return;
    const connected = this.publisher.getConnectedUserIds(sessionId);
    void this.notifications.notifyOfflineUsers([targetStudentId], connected, {
      title: circleTitle,
      body: "Your turn has arrived. Please join the reading session.",
      data: { event: "TURN_NOTIFICATION", lessonSessionId: sessionId },
    });
  }
}
