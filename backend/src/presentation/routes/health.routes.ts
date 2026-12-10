import { Router } from "express";

import { getDb } from "../../infrastructure/database/mongo.client.js";

export function createHealthRouter(): Router {
  const router = Router();

  router.get("/health", async (_req, res) => {
    try {
      const db = await getDb();
      await db.command({ ping: 1 });
      return res.json({ ok: true, database: "connected" });
    } catch {
      return res.status(503).json({ ok: false, database: "disconnected" });
    }
  });

  return router;
}
