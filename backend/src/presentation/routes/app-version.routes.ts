import { Router } from "express";

import type { AppVersionConfigEntity } from "../../domain/entities/knowledge.entity.js";
import { validateSemver } from "../../domain/validators/sanitize.validator.js";
import { getDb } from "../../infrastructure/database/mongo.client.js";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";

export function createAppVersionRouter(): Router {
  const router = Router();

  router.get("/app/version", async (_req, res) => {
    try {
      const db = await getDb();
      const cfg = await db
        .collection<AppVersionConfigEntity>("app_config")
        .findOne({ key: "version" });
      return res.json({
        minVersion: cfg?.minVersion ?? "1.0.0",
        latestVersion: cfg?.latestVersion ?? "1.0.0",
        forceUpdate: Boolean(cfg?.forceUpdate),
        updateUrlAndroid:
          cfg?.updateUrlAndroid ?? "https://play.google.com/store",
        updateUrlIos: cfg?.updateUrlIos ?? "https://apps.apple.com",
      });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.patch(
    "/admin/app-version",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const minVersion = validateSemver(req.body?.minVersion);
        const latestVersion = validateSemver(req.body?.latestVersion);
        if (!minVersion || !latestVersion) {
          return res.status(400).json({ error: "validation.invalidVersion" });
        }
        const forceUpdate = Boolean(req.body?.forceUpdate);

        const db = await getDb();
        const updated = await db
          .collection<AppVersionConfigEntity>("app_config")
          .findOneAndUpdate(
            { key: "version" },
            {
              $set: {
                minVersion,
                latestVersion,
                forceUpdate,
                updatedAt: Date.now(),
              },
            },
            { upsert: true, returnDocument: "after" },
          );

        return res.json({
          minVersion: updated?.minVersion ?? minVersion,
          latestVersion: updated?.latestVersion ?? latestVersion,
          forceUpdate: Boolean(updated?.forceUpdate),
          updateUrlAndroid:
            updated?.updateUrlAndroid ?? "https://play.google.com/store",
          updateUrlIos: updated?.updateUrlIos ?? "https://apps.apple.com",
        });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  return router;
}
