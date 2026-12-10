import { Router } from "express";

import type {
  CircleRequestEntity,
  CircleRequestStatus,
} from "../../domain/entities/circle.entity.js";
import {
  cleanSafeString,
  hasInjectionPattern,
} from "../../domain/validators/sanitize.validator.js";
import { getDb } from "../../infrastructure/database/mongo.client.js";
import { sendCircleStatusEmail } from "../../infrastructure/mail/email.service.js";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";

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
      const filter = req.user!.role === "admin" ? {} : { userId: req.user!.id };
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
    requireRole("admin"),
    async (req, res) => {
      try {
        const circleId = cleanSafeString(req.params.circleId, 64);
        const status = req.body?.status as CircleRequestStatus;
        if (!VALID_STATUSES.includes(status)) {
          return res.status(400).json({ error: "validation.invalidInput" });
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

        const db = await getDb();
        const updated = await db
          .collection<CircleRequestEntity>("circle_requests")
          .findOneAndUpdate(
            filter,
            { $set: setPayload },
            { returnDocument: "after" },
          );
        if (updated?.userEmail) {
          void sendCircleStatusEmail({
            to: updated.userEmail,
            name: updated.userName || "",
            status,
            reason,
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
