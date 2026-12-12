import { Router } from "express";

import { getDb } from "../../core/database/mongo.client.js";
import { resolveAppVersionPolicy } from "../admin/app-version.routes.js";

export function createHealthRouter(): Router {
  const router = Router();

  router.get("/health", async (_req, res) => {
    try {
      const db = await getDb();
      await db.command({ ping: 1 });
      const appVersion = await resolveAppVersionPolicy().catch(() => null);
      res.setHeader("Cache-Control", "no-store, max-age=0");
      return res.json({
        ok: true,
        database: "connected",
        ...(appVersion ? { appVersion } : {}),
      });
    } catch {
      return res.status(503).json({ ok: false, database: "disconnected" });
    }
  });

  return router;
}
