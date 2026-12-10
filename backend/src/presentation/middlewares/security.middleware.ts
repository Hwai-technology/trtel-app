import type { NextFunction, Request, Response } from "express";

import { deepSanitize } from "../../domain/validators/sanitize.validator.js";

/**
 * Applies strict HTTP security headers and recursive anti-NoSQL-injection
 * sanitization to all incoming JSON request bodies.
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

  if (req.body && typeof req.body === "object") {
    req.body = deepSanitize(req.body);
  }
  next();
}
