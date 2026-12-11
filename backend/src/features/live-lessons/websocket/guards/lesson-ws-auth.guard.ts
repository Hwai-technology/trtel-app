import type { IncomingMessage } from "node:http";
import {
  ACTIVE_LESSON_STATUSES,
  LESSON_ROUTES,
  type LessonParticipantRole,
  type LessonSessionSnapshotDto,
} from "../../contracts/index.js";

import { isUserAccountActive } from "../../../../core/middlewares/auth.middleware.js";
import { verifyToken } from "../../../../core/security/token.service.js";
import type { LessonSnapshotService } from "../../application/services/lesson-snapshot.service.js";
import type { LessonActor } from "../../domain/interfaces/lesson-contracts.interface.js";
import { LessonDomainError } from "../../errors/lesson-domain.error.js";

export type WsAuthResult =
  | {
      ok: true;
      actor: LessonActor;
      sessionId: string;
      participantRole: LessonParticipantRole;
      snapshot: LessonSessionSnapshotDto;
    }
  | {
      ok: false;
      statusCode: number;
      reason: string;
    };

export class LessonWsAuthGuard {
  constructor(private readonly snapshotService: LessonSnapshotService) {}

  async authenticateUpgrade(req: IncomingMessage): Promise<WsAuthResult> {
    const parsedUrl = new URL(req.url || "", "http://localhost");
    if (parsedUrl.pathname !== LESSON_ROUTES.WS_PATH) {
      return {
        ok: false,
        statusCode: 404,
        reason: "WebSocket only allowed for active lessons",
      };
    }

    const sessionId = (parsedUrl.searchParams.get("sessionId") || "").trim();
    const authHeader =
      typeof req.headers.authorization === "string"
        ? req.headers.authorization
        : "";
    const bearer = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const token = bearer || (parsedUrl.searchParams.get("token") || "").trim();

    if (!token || !sessionId) {
      return { ok: false, statusCode: 401, reason: "Missing credentials" };
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return { ok: false, statusCode: 401, reason: "Invalid or expired token" };
    }

    const active = await isUserAccountActive(decoded.sub);
    if (!active) {
      return { ok: false, statusCode: 401, reason: "Account suspended" };
    }

    const actor: LessonActor = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role,
    };

    try {
      const { snapshot, participantRole } =
        await this.snapshotService.getAuthorizedSnapshot(actor, sessionId);

      if (!ACTIVE_LESSON_STATUSES.includes(snapshot.session.status)) {
        return {
          ok: false,
          statusCode: 410,
          reason: "Lesson session is no longer active",
        };
      }

      return { ok: true, actor, sessionId, participantRole, snapshot };
    } catch (err) {
      const statusCode = err instanceof LessonDomainError ? err.statusCode : 403;
      return { ok: false, statusCode, reason: "Unauthorized lesson access" };
    }
  }
}
