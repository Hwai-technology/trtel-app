import {
  LESSON_LIMITS,
  LessonClientEventType,
  LessonErrorCode,
  LessonServerEventType,
  type LessonClientEventEnvelope,
  type LessonServerEventEnvelope,
} from "../../contracts/index.js";

import { createLessonServerEvent } from "../../application/services/lesson-event.factory.js";
import type { LessonSnapshotService } from "../../application/services/lesson-snapshot.service.js";
import type { JoinLeaveQueueUseCase } from "../../application/use-cases/join-leave-queue.use-case.js";
import type { StudentTurnUseCase } from "../../application/use-cases/student-turn.use-case.js";
import type {
  LessonActor,
  LessonEventPublisher,
} from "../../domain/interfaces/lesson-contracts.interface.js";
import { LessonDomainError } from "../../errors/lesson-domain.error.js";

export interface WsClientContext {
  user: LessonActor;
  sessionId: string;
  eventTimestamps: number[];
  send: (event: LessonServerEventEnvelope) => void;
}

export class LessonWsMessageHandler {
  constructor(
    private readonly snapshotService: LessonSnapshotService,
    private readonly joinLeaveUseCase: JoinLeaveQueueUseCase,
    private readonly studentTurnUseCase: StudentTurnUseCase,
  ) {}

  async handleRawMessage(
    ctx: WsClientContext,
    raw: Buffer | string,
    publisher: LessonEventPublisher,
  ): Promise<void> {
    const rawStr = typeof raw === "string" ? raw : raw.toString("utf8");
    if (Buffer.byteLength(rawStr, "utf8") > LESSON_LIMITS.MAX_WS_MESSAGE_BYTES) {
      this.sendError(ctx, LessonErrorCode.INVALID_INPUT);
      return;
    }

    if (this.isRateLimited(ctx)) {
      this.sendError(ctx, LessonErrorCode.INVALID_INPUT);
      return;
    }

    let parsed: LessonClientEventEnvelope;
    try {
      parsed = JSON.parse(rawStr) as LessonClientEventEnvelope;
    } catch {
      this.sendError(ctx, LessonErrorCode.INVALID_INPUT);
      return;
    }

    try {
      switch (parsed.event) {
        case LessonClientEventType.REQUEST_SESSION_STATE: {
          const { snapshot } = await this.snapshotService.getAuthorizedSnapshot(
            ctx.user,
            ctx.sessionId,
          );
          ctx.send(
            createLessonServerEvent(
              ctx.sessionId,
              snapshot.session.sequence,
              LessonServerEventType.SESSION_STATE_SYNC,
              snapshot,
            ),
          );
          return;
        }
        case LessonClientEventType.JOIN_LESSON: {
          const res = await this.joinLeaveUseCase.join(ctx.user, ctx.sessionId);
          publisher.broadcastEvents(ctx.sessionId, res.events);
          return;
        }
        case LessonClientEventType.LEAVE_LESSON: {
          const res = await this.joinLeaveUseCase.leave(ctx.user, ctx.sessionId);
          publisher.broadcastEvents(ctx.sessionId, res.events);
          return;
        }
        case LessonClientEventType.ACCEPT_TURN: {
          const res = await this.studentTurnUseCase.acceptTurn(
            ctx.user,
            ctx.sessionId,
          );
          publisher.broadcastEvents(ctx.sessionId, res.events);
          return;
        }
        case LessonClientEventType.FINISH_TURN: {
          const res = await this.studentTurnUseCase.finishTurn(
            ctx.user,
            ctx.sessionId,
          );
          publisher.broadcastEvents(ctx.sessionId, res.events);
          return;
        }
        default:
          this.sendError(ctx, LessonErrorCode.INVALID_INPUT);
      }
    } catch (err) {
      const code =
        err instanceof LessonDomainError ? err.code : LessonErrorCode.SERVER_ERROR;
      this.sendError(ctx, code);
    }
  }

  private isRateLimited(ctx: WsClientContext): boolean {
    const now = Date.now();
    const cutoff = now - 60_000;
    ctx.eventTimestamps = ctx.eventTimestamps.filter((ts) => ts > cutoff);
    if (ctx.eventTimestamps.length >= LESSON_LIMITS.WS_EVENTS_PER_MINUTE) {
      return true;
    }
    ctx.eventTimestamps.push(now);
    return false;
  }

  private sendError(ctx: WsClientContext, code: LessonErrorCode): void {
    ctx.send(
      createLessonServerEvent(
        ctx.sessionId,
        0,
        LessonServerEventType.ERROR,
        { code },
      ),
    );
  }
}
