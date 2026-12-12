import type { LessonParticipantRole } from "../contracts/index.js";
import type { Db } from "mongodb";

import type {
  CircleEntity,
  CircleRequestEntity,
} from "../../circles/circle.entity.js";
import type { LessonSessionEntity } from "../domain/entities/lesson-session.entity.js";
import type { LessonActor } from "../domain/interfaces/lesson-contracts.interface.js";
import {
  StudentNotRegisteredError,
  UnauthorizedLessonActionError,
} from "../errors/lesson-domain.error.js";

export class LessonAuthorizationPolicy {
  canManageCircle(actor: LessonActor, circle: CircleEntity): boolean {
    if (actor.role === "admin") return true;
    if (actor.role !== "teacher") return false;
    if (circle.createdBy === actor.id) return true;
    if (
      circle.teacherEmail &&
      actor.email &&
      circle.teacherEmail.toLowerCase() === actor.email.toLowerCase()
    ) {
      return true;
    }
    return false;
  }

  async isEnrolledStudent(
    db: Db,
    circleId: string,
    userId: string,
  ): Promise<boolean> {
    const enrollment = await db
      .collection<CircleRequestEntity>("circle_requests")
      .findOne({ circleId, userId, status: "accepted" });
    return Boolean(enrollment);
  }

  async assertCanManageSession(
    db: Db,
    actor: LessonActor,
    session: LessonSessionEntity,
  ): Promise<void> {
    if (actor.role === "admin") return;
    if (actor.role === "teacher" && session.teacherId === actor.id) return;
    const circle = await db
      .collection<CircleEntity>("circles")
      .findOne({ id: session.circleId });
    if (circle && this.canManageCircle(actor, circle)) return;
    throw new UnauthorizedLessonActionError();
  }

  async resolveParticipantRole(
    db: Db,
    actor: LessonActor,
    session: LessonSessionEntity,
  ): Promise<LessonParticipantRole> {
    if (actor.role === "admin") return "teacher";
    if (actor.role === "teacher" && session.teacherId === actor.id) {
      return "teacher";
    }
    const circle = await db
      .collection<CircleEntity>("circles")
      .findOne({ id: session.circleId });
    if (circle && this.canManageCircle(actor, circle)) return "teacher";

    const enrolled = await this.isEnrolledStudent(db, session.circleId, actor.id);
    if (enrolled) return "student";
    throw new StudentNotRegisteredError();
  }
}
