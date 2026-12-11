import type { NextFunction, Request, Response } from "express";

import { ENV } from "../config/env.js";
import { deepSanitize } from "../validators/sanitize.validator.js";

/**
 * Applies strict HTTP security headers (CSP, HSTS in production, anti-sniff,
 * anti-clickjacking, Permissions-Policy, CORP) and strips `X-Powered-By`,
 * while recursively sanitizing incoming JSON bodies and query objects against
 * NoSQL operator injection (`$`) and prototype pollution.
 */
export function securityMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  if (ENV.isProduction) {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }

  if (req.body && typeof req.body === "object") {
    req.body = deepSanitize(req.body);
  }
  if (req.query && typeof req.query === "object") {
    req.query = deepSanitize(req.query);
  }
  next();
}
