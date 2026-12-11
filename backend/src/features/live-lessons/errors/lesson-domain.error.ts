import { LessonErrorCode } from "../contracts/index.js";

export class LessonDomainError extends Error {
  readonly statusCode: number;
  readonly code: LessonErrorCode;

  constructor(statusCode: number, code: LessonErrorCode) {
    super(code);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class LessonNotFoundError extends LessonDomainError {
  constructor(code: LessonErrorCode = LessonErrorCode.SESSION_NOT_FOUND) {
    super(404, code);
  }
}

export class LessonNotActiveError extends LessonDomainError {
  constructor(code: LessonErrorCode = LessonErrorCode.SESSION_NOT_ACTIVE) {
    super(409, code);
  }
}

export class InvalidQueueTransitionError extends LessonDomainError {
  constructor(code: LessonErrorCode = LessonErrorCode.INVALID_TRANSITION) {
    super(409, code);
  }
}

export class TurnAlreadyAssignedError extends LessonDomainError {
  constructor() {
    super(409, LessonErrorCode.TURN_ALREADY_ACTIVE);
  }
}

export class UnauthorizedLessonActionError extends LessonDomainError {
  constructor(code: LessonErrorCode = LessonErrorCode.FORBIDDEN) {
    super(403, code);
  }
}

export class StudentNotRegisteredError extends LessonDomainError {
  constructor() {
    super(403, LessonErrorCode.NOT_ENROLLED);
  }
}

export function isMongoDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  );
}
