import crypto from "node:crypto";
import { Router } from "express";

import type { ReminderEntity } from "../../domain/entities/knowledge.entity.js";
import { validateReminderInput } from "../../domain/validators/knowledge.validator.js";
import { cleanSafeString } from "../../domain/validators/sanitize.validator.js";
import { getDb } from "../../infrastructure/database/mongo.client.js";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";

export function createRemindersRouter(): Router {
  const router = Router();

  router.get(
    "/admin/reminders",
    requireAuth,
    requireRole("admin"),
    async (_req, res) => {
      try {
        const db = await getDb();
        const reminders = await db
          .collection<ReminderEntity>("reminders")
          .find({})
          .sort({ createdAt: -1 })
          .toArray();
        return res.json({ reminders });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.post(
    "/admin/reminders",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const parsed = validateReminderInput(req.body);
        if (!parsed.ok) return res.status(400).json({ error: parsed.error });
        const now = Date.now();
        const doc: ReminderEntity = {
          id: crypto.randomBytes(4).toString("hex"),
          ...parsed.data,
          createdAt: now,
          updatedAt: now,
        };
        const db = await getDb();
        await db.collection<ReminderEntity>("reminders").insertOne(doc);
        return res.status(201).json({ reminder: doc });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.patch(
    "/admin/reminders/:id",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const id = cleanSafeString(req.params.id, 32);
        if (!id) return res.status(400).json({ error: "validation.invalidInput" });
        const updates: Partial<ReminderEntity> = { updatedAt: Date.now() };
        if (typeof req.body?.isPublished === "boolean") {
          updates.isPublished = req.body.isPublished;
        }
        if (req.body?.title !== undefined) {
          const parsed = validateReminderInput(req.body);
          if (!parsed.ok) return res.status(400).json({ error: parsed.error });
          Object.assign(updates, parsed.data);
        }

        const db = await getDb();
        const updated = await db
          .collection<ReminderEntity>("reminders")
          .findOneAndUpdate(
            { id },
            { $set: updates },
            { returnDocument: "after" },
          );
        if (!updated) return res.status(404).json({ error: "errors.unknown" });
        return res.json({ reminder: updated });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.delete(
    "/admin/reminders/:id",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const id = cleanSafeString(req.params.id, 32);
        const db = await getDb();
        await db.collection<ReminderEntity>("reminders").deleteOne({ id });
        return res.json({ ok: true });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.get("/reminders", async (_req, res) => {
    try {
      const db = await getDb();
      const now = Date.now();
      const reminders = await db
        .collection<ReminderEntity>("reminders")
        .find({
          isPublished: true,
          $or: [
            { scheduledAt: null },
            { scheduledAt: { $exists: false } },
            { scheduledAt: { $lte: now } },
          ],
        })
        .sort({ createdAt: -1 })
        .toArray();
      return res.json({ reminders });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  return router;
}
