import { Router } from "express";

import type {
  CircleEntity,
  CircleRequestEntity,
  CircleRequestStatus,
} from "./circle.entity.js";
import {
  cleanSafeString,
  hasInjectionPattern,
} from "../../core/validators/sanitize.validator.js";
import { getDb } from "../../core/database/mongo.client.js";
import {
  resolveEmailLocale,
  sendCircleStatusEmail,
} from "../../core/mail/email.service.js";
import { requireAuth, requireRole } from "../../core/middlewares/auth.middleware.js";

const VALID_STATUSES: CircleRequestStatus[] = [
  "pending",
  "accepted",
  "rejected",
];

export function createCircleRequestsRouter(): Router {
  const router = Router();

  router.get("/circle-requests", requireAuth, async (req, res) => {
    try {
      const db = await getDb();
      let filter: Record<string, unknown> = { userId: req.user!.id };
      if (req.user!.role === "admin") {
        filter = {};
      } else if (req.user!.role === "teacher") {
        const owned = await db
          .collection<CircleEntity>("circles")
          .find({ createdBy: req.user!.id }, { projection: { id: 1 } })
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
        (req.user!.role === "teacher" && circle.createdBy === req.user!.id)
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
          { $set: doc, $unset: { rejectionReason: "" } },
          { upsert: true },
        );
      return res.status(201).json({ request: doc });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.delete("/circle-requests/:circleId", requireAuth, async (req, res) => {
    try {
      const circleId = cleanSafeString(req.params.circleId, 64);
      const db = await getDb();
      await db.collection<CircleRequestEntity>("circle_requests").deleteOne({
        userId: req.user!.id,
        circleId,
      });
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
        if (req.user!.role === "teacher") {
          const circle = await db
            .collection<CircleEntity>("circles")
            .findOne({ id: circleId });
          if (!circle || circle.createdBy !== req.user!.id) {
            return res.status(403).json({ error: "errors.forbidden" });
          }
        }
        const filter: Partial<Pick<CircleRequestEntity, "circleId" | "userId">> =
          { circleId };
        if (req.body?.userId) {
          filter.userId = cleanSafeString(String(req.body.userId), 64);
        }

        const reason = cleanSafeString(req.body?.rejectionReason ?? "", 300);
        const setPayload: Partial<CircleRequestEntity> = { status };
        if (status === "rejected" && reason && !hasInjectionPattern(reason)) {
          setPayload.rejectionReason = reason;
        }

        const updated = await db
          .collection<CircleRequestEntity>("circle_requests")
          .findOneAndUpdate(
            filter,
            { $set: setPayload },
            { returnDocument: "after" },
          );
        if (updated?.userEmail) {
          const emailLocale = resolveEmailLocale(
            req.body?.locale,
            req.headers["accept-language"],
          );
          void sendCircleStatusEmail({
            to: updated.userEmail,
            name: updated.userName || "",
            status,
            reason,
            locale: emailLocale,
          }).catch(() => {});
        }
        return res.json({ request: updated });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  return router;
}
