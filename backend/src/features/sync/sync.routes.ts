import { Router } from "express";

import { ALLOWED_SYNC_COLLECTIONS } from "../../core/config/env.js";
import { deepSanitize } from "../../core/validators/sanitize.validator.js";
import { getDb } from "../../core/database/mongo.client.js";
import { requireAuth } from "../../core/middlewares/auth.middleware.js";

export function createSyncRouter(): Router {
  const router = Router();

  router.post("/sync/:collection", requireAuth, async (req, res) => {
    try {
      const collection = req.params.collection;
      if (!ALLOWED_SYNC_COLLECTIONS.has(collection)) {
        return res.status(400).json({ error: "cloud.invalidCollection" });
      }
      const db = await getDb();
      const now = Date.now();
      await db.collection("user_sync").updateOne(
        { userId: req.user!.id, collection },
        {
          $set: {
            userId: req.user!.id,
            collection,
            schemaVersion: Math.max(1, Number(req.body?.schemaVersion || 1)),
            items: deepSanitize(req.body?.items ?? []),
            updatedAt: now,
          },
        },
        { upsert: true },
      );
      return res.json({ ok: true, collection, updatedAt: now });
    } catch {
      return res.status(500).json({ error: "cloud.syncFailed" });
    }
  });

  router.get("/sync/:collection", requireAuth, async (req, res) => {
    try {
      const collection = req.params.collection;
      if (!ALLOWED_SYNC_COLLECTIONS.has(collection)) {
        return res.status(400).json({ error: "cloud.invalidCollection" });
      }
      const db = await getDb();
      const doc = await db
        .collection("user_sync")
        .findOne({ userId: req.user!.id, collection });
      return res.json({
        collection,
        items: doc?.items ?? null,
        updatedAt: doc?.updatedAt ?? null,
      });
    } catch {
      return res.status(500).json({ error: "cloud.syncFailed" });
    }
  });

  return router;
}
