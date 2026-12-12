import type { NextFunction, Request, RequestHandler, Response } from "express";
import { ObjectId } from "mongodb";

import type { UserEntity, UserRole } from "../../features/auth/user.entity.js";
import { getDb } from "../database/mongo.client.js";
import { verifyToken } from "../security/token.service.js";

/**
 * Verifies JWT signature, expiration, AND confirms the user account is still active
 * in MongoDB so suspended accounts are revoked immediately rather than remaining valid
 * until token expiry.
 */
export async function findActiveAuthUser(userId: string): Promise<{
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
} | null> {
  if (!ObjectId.isValid(userId)) return null;
  const db = await getDb();
  const user = await db
    .collection<UserEntity>("users")
    .findOne(
      { _id: new ObjectId(userId) },
      { projection: { name: 1, email: 1, phone: 1, role: 1, isActive: 1 } },
    );
  if (!user || user.isActive === false) return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    role: user.role,
  };
}

export async function isUserAccountActive(userId: string): Promise<boolean> {
  const user = await findActiveAuthUser(userId);
  return Boolean(user);
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<Response | void> {
  const authHeader = String(req.headers.authorization || "");
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "auth.unauthorized" });
  }
  const token = authHeader.slice(7).trim();
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: "auth.unauthorized" });
  }

  try {
    const liveUser = await findActiveAuthUser(decoded.sub);
    if (!liveUser) {
      return res.status(401).json({ error: "auth.unauthorized" });
    }
    req.user = liveUser;
  } catch {
    return res.status(500).json({ error: "errors.serverError" });
  }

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
