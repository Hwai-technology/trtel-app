import type { AuthUser } from "@/interfaces/auth/auth.interface";
import type { Circle } from "@/interfaces/circles/circle.interface";

/**
 * Checks whether the signed-in teacher owns the given circle.
 * Matches by authoritative `createdBy === user.id` first, with a secondary
 * case-insensitive match on `teacherEmail` for resilient ownership recognition.
 */
export function isCircleTeacherOwner(
  circle: Pick<Circle, "createdBy" | "teacherEmail"> | null | undefined,
  user: Pick<AuthUser, "id" | "email" | "role"> | null | undefined,
): boolean {
  if (!circle || !user || user.role !== "teacher") return false;
  if (circle.createdBy && circle.createdBy === user.id) return true;
  if (
    circle.teacherEmail &&
    user.email &&
    circle.teacherEmail.toLowerCase() === user.email.toLowerCase()
  ) {
    return true;
  }
  return false;
}

export function canManageCircle(
  circle: Pick<Circle, "createdBy" | "teacherEmail"> | null | undefined,
  user: Pick<AuthUser, "id" | "email" | "role"> | null | undefined,
): boolean {
  if (!circle || !user) return false;
  return user.role === "admin" || isCircleTeacherOwner(circle, user);
}
