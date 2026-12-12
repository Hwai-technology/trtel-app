import { Router } from "express";
import { ObjectId } from "mongodb";

import type { UserEntity } from "../auth/user.entity.js";
import type {
  CircleEntity,
  CircleRequestEntity,
  CircleRequestStatus,
} from "./circle.entity.js";
import { CircleEventType, createCircleEvent } from "./circles.events.js";
import type { CirclesRealtimeGateway } from "./circles-ws.gateway.js";
import {
  cleanSafeString,
  hasInjectionPattern,
} from "../../core/validators/sanitize.validator.js";
import { getDb } from "../../core/database/mongo.client.js";
import {
  resolveEmailLocale,
  sendCircleStatusEmail,
  sendNewJoinRequestEmail,
  sendStudentRemovedFromCircleEmail,
} from "../../core/mail/email.service.js";
import { requireAuth, requireRole } from "../../core/middlewares/auth.middleware.js";
import { ExpoPushNotificationProvider } from "../live-lessons/infrastructure/notifications/expo-push.notification.provider.js";

const VALID_STATUSES: CircleRequestStatus[] = [
  "pending",
  "accepted",
  "rejected",
];

const pushNotifier = new ExpoPushNotificationProvider();

function isCircleOwnedByTeacher(
  circle: Pick<CircleEntity, "createdBy" | "teacherEmail">,
  user: { id: string; email: string; role: string },
): boolean {
  if (user.role !== "teacher") return false;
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

async function syncCircleEnrolledCount(circleId: string): Promise<number> {
  const db = await getDb();
  const count = await db
    .collection<CircleRequestEntity>("circle_requests")
    .countDocuments({ circleId, status: "accepted" });
  await db
    .collection<CircleEntity>("circles")
    .updateOne({ id: circleId }, { $set: { enrolledStudents: count } });
  return count;
}

export function createCircleRequestsRouter(
  circlesGateway?: CirclesRealtimeGateway,
): Router {
  const router = Router();

  router.get("/circle-requests", requireAuth, async (req, res) => {
    try {
      const db = await getDb();
      let filter: Record<string, unknown> = { userId: req.user!.id };
      if (req.user!.role === "admin") {
        filter = {};
      } else if (req.user!.role === "teacher") {
        const teacherEmail = req.user!.email.toLowerCase();
        const owned = await db
          .collection<CircleEntity>("circles")
          .find(
            {
              $or: [
                { createdBy: req.user!.id },
                { teacherEmail },
              ],
            },
            { projection: { id: 1 } },
          )
          .toArray();
        const ownedIds = owned.map((c) => c.id);
        filter =
          ownedIds.length > 0
            ? { $or: [{ userId: req.user!.id }, { circleId: { $in: ownedIds } }] }
            : { userId: req.user!.id };
      }
      const requests = await db
        .collection<CircleRequestEntity>("circle_requests")
        .find(filter)
        .sort({ requestedAt: -1 })
        .toArray();
      return res.json({ requests });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.post("/circle-requests", requireAuth, async (req, res) => {
    try {
      const circleId = cleanSafeString(req.body?.circleId, 64);
      if (!circleId || hasInjectionPattern(circleId)) {
        return res.status(400).json({ error: "validation.invalidInput" });
      }

      const db = await getDb();
      const circle = await db
        .collection<CircleEntity>("circles")
        .findOne({ id: circleId });
      if (!circle) {
        return res.status(404).json({ error: "lesson.circleNotFound" });
      }
      if (
        req.user!.role === "admin" ||
        isCircleOwnedByTeacher(circle, req.user!)
      ) {
        return res.status(400).json({ error: "circles.cannotJoinOwnCircle" });
      }

      const doc: CircleRequestEntity = {
        circleId,
        userId: req.user!.id,
        userName: req.user!.name,
        userEmail: req.user!.email,
        status: "pending",
        requestedAt: Date.now(),
      };
      await db
        .collection<CircleRequestEntity>("circle_requests")
        .updateOne(
          { userId: req.user!.id, circleId },
          {
            $set: doc,
            $unset: { rejectionReason: "", removedAt: "", removedBy: "" },
          },
          { upsert: true },
        );

      // Emit realtime event AFTER DB commit to the circle owner (teacher), the student, and admins
      circlesGateway?.emitToUsers(
        [circle.createdBy, req.user!.id],
        createCircleEvent(CircleEventType.JOIN_REQUEST_CREATED, {
          circleId,
          circleTitle: circle.title,
          userId: req.user!.id,
          request: doc,
        }),
      );

      // Notify the circle owner (teacher) via Email & Push Notification
      if (circle.createdBy && ObjectId.isValid(circle.createdBy)) {
        const teacher = await db
          .collection<UserEntity>("users")
          .findOne({ _id: new ObjectId(circle.createdBy) });
        const emailLocale = resolveEmailLocale(
          req.body?.locale,
          req.headers["accept-language"],
        );
        if (teacher?.email) {
          void sendNewJoinRequestEmail({
            to: teacher.email,
            teacherName: teacher.name || circle.teacherName,
            studentName: req.user!.name,
            studentEmail: req.user!.email,
            circleTitle: circle.title,
            locale: emailLocale,
          }).catch(() => {});
        }
        void pushNotifier
          .notifyOfflineUsers([circle.createdBy], new Set(), {
            title:
              emailLocale === "en"
                ? `New join request · ${circle.title}`
                : `طلب انضمام جديد · ${circle.title}`,
            body:
              emailLocale === "en"
                ? `${req.user!.name} requested to join your circle.`
                : `تقدّم ${req.user!.name} بطلب للانضمام إلى حلقتك.`,
            data: { type: "circle_join_request", circleId },
          })
          .catch(() => {});
      }

      return res.status(201).json({ request: doc });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.delete("/circle-requests/:circleId", requireAuth, async (req, res) => {
    try {
      const circleId = cleanSafeString(req.params.circleId, 64);
      const db = await getDb();
      const circle = await db
        .collection<CircleEntity>("circles")
        .findOne({ id: circleId });
      await db.collection<CircleRequestEntity>("circle_requests").deleteOne({
        userId: req.user!.id,
        circleId,
      });
      const enrolledStudents = await syncCircleEnrolledCount(circleId);

      circlesGateway?.emitToUsers(
        [circle?.createdBy, req.user!.id],
        createCircleEvent(CircleEventType.JOIN_REQUEST_CANCELLED, {
          circleId,
          circleTitle: circle?.title,
          userId: req.user!.id,
          enrolledStudents,
        }),
      );
      return res.json({ ok: true });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.patch(
    "/circle-requests/:circleId",
    requireAuth,
    requireRole("admin", "teacher"),
    async (req, res) => {
      try {
        const circleId = cleanSafeString(req.params.circleId, 64);
        const status = req.body?.status as CircleRequestStatus;
        if (!VALID_STATUSES.includes(status)) {
          return res.status(400).json({ error: "validation.invalidInput" });
        }
        const db = await getDb();
        const circle = await db
          .collection<CircleEntity>("circles")
          .findOne({ id: circleId });
        if (!circle) {
          return res.status(404).json({ error: "lesson.circleNotFound" });
        }
        if (
          req.user!.role === "teacher" &&
          !isCircleOwnedByTeacher(circle, req.user!)
        ) {
          return res.status(403).json({ error: "errors.forbidden" });
        }

        const filter: Partial<Pick<CircleRequestEntity, "circleId" | "userId">> =
          { circleId };
        if (req.body?.userId) {
          filter.userId = cleanSafeString(String(req.body.userId), 64);
        }

        const reason = cleanSafeString(req.body?.rejectionReason ?? "", 300);
        const setPayload: Partial<CircleRequestEntity> = { status };
        const updateDoc: Record<string, unknown> = { $set: setPayload };
        if (status === "rejected" && reason && !hasInjectionPattern(reason)) {
          setPayload.rejectionReason = reason;
        } else if (status === "accepted") {
          updateDoc.$unset = { rejectionReason: "", removedAt: "", removedBy: "" };
        }

        const updated = await db
          .collection<CircleRequestEntity>("circle_requests")
          .findOneAndUpdate(filter, updateDoc, { returnDocument: "after" });

        if (!updated) {
          return res.status(404).json({ error: "validation.invalidInput" });
        }

        const enrolledStudents = await syncCircleEnrolledCount(circleId);

        circlesGateway?.emitToUsers(
          [circle.createdBy, updated.userId, req.user!.id],
          createCircleEvent(
            status === "accepted"
              ? CircleEventType.JOIN_REQUEST_APPROVED
              : CircleEventType.JOIN_REQUEST_REJECTED,
            {
              circleId,
              circleTitle: circle.title,
              userId: updated.userId,
              request: updated,
              reason: status === "rejected" ? reason : undefined,
              enrolledStudents,
            },
          ),
        );

        const emailLocale = resolveEmailLocale(
          req.body?.locale,
          req.headers["accept-language"],
        );

        if (updated.userEmail) {
          void sendCircleStatusEmail({
            to: updated.userEmail,
            name: updated.userName || "",
            status,
            circleTitle: circle.title,
            reason,
            locale: emailLocale,
          }).catch(() => {});
        }

        if (updated.userId) {
          void pushNotifier
            .notifyOfflineUsers([updated.userId], new Set(), {
              title:
                status === "accepted"
                  ? emailLocale === "en"
                    ? `Approved · ${circle.title}`
                    : `تم قبولك في ${circle.title}`
                  : emailLocale === "en"
                    ? `Request Updated · ${circle.title}`
                    : `تحديث طلب الانضمام · ${circle.title}`,
              body:
                status === "accepted"
                  ? emailLocale === "en"
                    ? "Your join request was approved. You can now enter the circle."
                    : "تم قبول طلب انضمامك للحلقة، يمكنك الدخول الآن."
                  : reason ||
                    (emailLocale === "en"
                      ? "Your join request was not approved."
                      : "لم يتم قبول طلب انضمامك للحلقة."),
              data: { type: "circle_request_status", circleId, status },
            })
            .catch(() => {});
        }

        return res.json({ request: updated });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  /**
   * Teacher/Admin removes an enrolled student from a circle with a mandatory reason.
   * Revokes enrollment, updates enrolledStudents count, and sends a bilingual email + push notification.
   */
  router.post(
    "/circle-requests/:circleId/remove-student",
    requireAuth,
    requireRole("admin", "teacher"),
    async (req, res) => {
      try {
        const circleId = cleanSafeString(req.params.circleId, 64);
        const targetUserId = cleanSafeString(String(req.body?.userId ?? ""), 64);
        const reason = cleanSafeString(String(req.body?.reason ?? ""), 300);

        if (!circleId || !targetUserId || hasInjectionPattern(targetUserId)) {
          return res.status(400).json({ error: "validation.invalidInput" });
        }
        if (reason.length < 3 || hasInjectionPattern(reason)) {
          return res
            .status(400)
            .json({ error: "circles.removalReasonRequired" });
        }

        const db = await getDb();
        const circle = await db
          .collection<CircleEntity>("circles")
          .findOne({ id: circleId });
        if (!circle) {
          return res.status(404).json({ error: "lesson.circleNotFound" });
        }
        if (
          req.user!.role === "teacher" &&
          !isCircleOwnedByTeacher(circle, req.user!)
        ) {
          return res.status(403).json({ error: "errors.forbidden" });
        }

        const updated = await db
          .collection<CircleRequestEntity>("circle_requests")
          .findOneAndUpdate(
            { circleId, userId: targetUserId, status: "accepted" },
            {
              $set: {
                status: "rejected",
                rejectionReason: reason,
                removedAt: Date.now(),
                removedBy: req.user!.id,
              },
            },
            { returnDocument: "after" },
          );

        if (!updated) {
          return res.status(404).json({ error: "circles.studentNotEnrolled" });
        }

        const enrolledStudents = await syncCircleEnrolledCount(circleId);

        circlesGateway?.emitToUsers(
          [circle.createdBy, targetUserId, req.user!.id],
          createCircleEvent(CircleEventType.STUDENT_REMOVED, {
            circleId,
            circleTitle: circle.title,
            userId: targetUserId,
            request: updated,
            reason,
            enrolledStudents,
          }),
        );

        const emailLocale = resolveEmailLocale(
          req.body?.locale,
          req.headers["accept-language"],
        );

        let studentEmail = updated.userEmail;
        let studentName = updated.userName || "";
        if (!studentEmail && ObjectId.isValid(targetUserId)) {
          const userDoc = await db
            .collection<UserEntity>("users")
            .findOne({ _id: new ObjectId(targetUserId) });
          if (userDoc) {
            studentEmail = userDoc.email;
            studentName = studentName || userDoc.name;
          }
        }

        if (studentEmail) {
          void sendStudentRemovedFromCircleEmail({
            to: studentEmail,
            studentName: studentName || studentEmail,
            circleTitle: circle.title,
            teacherName: req.user!.name || circle.teacherName,
            reason,
            locale: emailLocale,
          }).catch(() => {});
        }

        void pushNotifier
          .notifyOfflineUsers([targetUserId], new Set(), {
            title:
              emailLocale === "en"
                ? `Removed from ${circle.title}`
                : `تم إخراجك من ${circle.title}`,
            body:
              emailLocale === "en"
                ? `Reason: ${reason}`
                : `السبب: ${reason}`,
            data: { type: "circle_student_removed", circleId, reason },
          })
          .catch(() => {});

        return res.json({
          ok: true,
          request: updated,
          enrolledStudents,
        });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  return router;
}
