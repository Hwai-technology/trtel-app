import crypto from "node:crypto";
import { Router } from "express";

import type { CircleEntity } from "./circle.entity.js";
import { CircleEventType, createCircleEvent } from "./circles.events.js";
import type { CirclesRealtimeGateway } from "./circles-ws.gateway.js";
import { validateCreateCircleInput } from "./circle.validator.js";
import {
  cleanSafeString,
  hasInjectionPattern,
} from "../../core/validators/sanitize.validator.js";
import { getDb } from "../../core/database/mongo.client.js";
import { requireAuth, requireRole } from "../../core/middlewares/auth.middleware.js";

export function createCirclesRouter(
  circlesGateway?: CirclesRealtimeGateway,
): Router {
  const router = Router();

  router.get("/circles", async (_req, res) => {
    try {
      const db = await getDb();
      const circles = await db
        .collection<CircleEntity>("circles")
        .find({})
        .sort({ createdAt: -1 })
        .limit(200)
        .toArray();
      return res.json({ circles });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.post(
    "/circles",
    requireAuth,
    requireRole("admin", "teacher"),
    async (req, res) => {
      try {
        const parsed = validateCreateCircleInput(
          req.body,
          req.user?.name ?? "المعلم",
        );
        if (!parsed.ok) {
          return res.status(400).json({ error: parsed.error });
        }

        const circle: CircleEntity = {
          id: crypto.randomBytes(4).toString("hex"),
          ...parsed.data,
          teacherEmail: req.user!.email.toLowerCase(),
          enrolledStudents: 0,
          createdBy: req.user!.id,
          createdAt: Date.now(),
        };

        const db = await getDb();
        await db.collection<CircleEntity>("circles").insertOne(circle);
        circlesGateway?.broadcastAll(
          createCircleEvent(CircleEventType.CIRCLE_CREATED, { circle }),
        );
        return res.status(201).json({ circle });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.patch(
    "/circles/:id",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const id = cleanSafeString(req.params.id, 32);
        if (!id || hasInjectionPattern(id)) {
          return res.status(400).json({ error: "validation.invalidInput" });
        }
        const updates: Partial<Pick<CircleEntity, "isActive" | "title">> = {};
        if (typeof req.body?.isActive === "boolean") {
          updates.isActive = req.body.isActive;
        }
        if (typeof req.body?.title === "string") {
          const title = cleanSafeString(req.body.title, 120);
          if (title.length >= 3 && !hasInjectionPattern(title)) {
            updates.title = title;
          }
        }

        const db = await getDb();
        const result = await db
          .collection<CircleEntity>("circles")
          .findOneAndUpdate(
            { id },
            { $set: updates },
            { returnDocument: "after" },
          );
        if (!result) {
          return res.status(404).json({ error: "errors.unknown" });
        }
        circlesGateway?.broadcastAll(
          createCircleEvent(CircleEventType.CIRCLE_UPDATED, { circle: result }),
        );
        return res.json({ circle: result });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  return router;
}
