import {
  LESSON_LIMITS,
  LessonErrorCode,
  type ApiErrorResponse,
  type ApiSuccessResponse,
  type StartLessonRequestDto,
} from "../../contracts/index.js";
import type { Request, Response } from "express";

import {
  cleanSafeString,
  hasInjectionPattern,
} from "../../../../core/validators/sanitize.validator.js";
import type { LessonActor } from "../../domain/interfaces/lesson-contracts.interface.js";
import { LessonDomainError } from "../../errors/lesson-domain.error.js";

export function extractActor(req: Request): LessonActor {
  return {
    id: req.user!.id,
    name: req.user!.name,
    email: req.user!.email,
    role: req.user!.role,
  };
}

export function validateIdentifier(raw: string | undefined): string | null {
  if (!raw) return null;
  const cleaned = cleanSafeString(raw, LESSON_LIMITS.MAX_ID_LENGTH);
  if (!cleaned || hasInjectionPattern(cleaned)) return null;
  return cleaned;
}

export function validateStartLessonBody(
  body: Record<string, unknown>,
): StartLessonRequestDto {
  const meetingUrl =
    typeof body.meetingUrl === "string"
      ? cleanSafeString(body.meetingUrl, LESSON_LIMITS.MAX_MEETING_URL_LENGTH)
      : undefined;
  const turnTimeoutSeconds =
    body.turnTimeoutSeconds !== undefined
      ? Number(body.turnTimeoutSeconds)
      : undefined;
  const prepopulateQueue =
    typeof body.prepopulateQueue === "boolean" ? body.prepopulateQueue : false;

  return { meetingUrl, turnTimeoutSeconds, prepopulateQueue };
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
): Response {
  const body: ApiSuccessResponse<T> = { success: true, data, meta: null };
  return res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
): Response {
  const body: ApiErrorResponse = {
    success: false,
    error: { code, message: code, details: null },
  };
  return res.status(statusCode).json(body);
}

export function handleLessonControllerError(
  res: Response,
  err: unknown,
): Response {
  if (err instanceof LessonDomainError) {
    return sendError(res, err.statusCode, err.code);
  }
  return sendError(res, 500, LessonErrorCode.SERVER_ERROR);
}
