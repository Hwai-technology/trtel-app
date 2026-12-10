import { Router } from "express";

import { cachedUpstreamJson } from "../../infrastructure/http/upstream-cache.service.js";

/**
 * SSRF-safe allowlisted upstream proxy routes with server-side caching.
 */
export function createProxyRouter(): Router {
  const router = Router();

  router.get("/proxy/quran/page/:page", async (req, res) => {
    const page = Number(req.params.page);
    if (!Number.isInteger(page) || page < 1 || page > 604) {
      return res.status(400).json({ error: "validation.invalidInput" });
    }
    try {
      const data = await cachedUpstreamJson(
        `mushaf:${page}`,
        `https://api.alquran.cloud/v1/page/${page}/quran-uthmani`,
        24 * 60 * 60 * 1000,
      );
      return res.json(data);
    } catch {
      return res.status(502).json({ error: "errors.mushafLoadFailed" });
    }
  });

  router.get("/proxy/reciters", async (_req, res) => {
    try {
      const data = await cachedUpstreamJson(
        "reciters:ar",
        "https://mp3quran.net/api/v3/reciters?language=ar",
        12 * 60 * 60 * 1000,
      );
      return res.json(data);
    } catch {
      return res.status(502).json({ error: "errors.recitersLoadFailed" });
    }
  });

  router.get("/proxy/adhkar", async (_req, res) => {
    try {
      const data = await cachedUpstreamJson(
        "adhkar:hisn",
        "https://raw.githubusercontent.com/rn0x/Adhkar-json/main/adhkar.json",
        24 * 60 * 60 * 1000,
      );
      return res.json(data);
    } catch {
      return res.status(502).json({ error: "errors.serverError" });
    }
  });

  return router;
}
