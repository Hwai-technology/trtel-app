import type { NextFunction, Request, RequestHandler, Response } from "express";

import type { UserRole } from "../../domain/entities/user.entity.js";
import { verifyToken } from "../../infrastructure/security/token.service.js";

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Response | void {
  const authHeader = String(req.headers.authorization || "");
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "auth.unauthorized" });
  }
  const token = authHeader.slice(7).trim();
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: "auth.unauthorized" });
  }
  req.user = {
    id: decoded.sub,
    email: decoded.email,
    name: decoded.name,
    role: decoded.role,
  };
  return next();
}

export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "auth.forbidden" });
    }
    return next();
  };
}
