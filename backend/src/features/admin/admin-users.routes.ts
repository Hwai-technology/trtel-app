import { Router } from "express";
import { ObjectId } from "mongodb";

import type { UserEntity, UserRole } from "../auth/user.entity.js";
import { cleanSafeString } from "../../core/validators/sanitize.validator.js";
import { getDb } from "../../core/database/mongo.client.js";
import { requireAuth, requireRole } from "../../core/middlewares/auth.middleware.js";

export function createAdminUsersRouter(): Router {
  const router = Router();

  router.get(
    "/admin/users",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const roleParam = cleanSafeString(String(req.query?.role || ""), 20);
        const filter: Partial<Pick<UserEntity, "role">> =
          roleParam === "student" ||
          roleParam === "teacher" ||
          roleParam === "admin"
            ? { role: roleParam as UserRole }
            : {};

        const db = await getDb();
        const rawUsers = await db
          .collection<UserEntity>("users")
          .find(filter, { projection: { passwordHash: 0 } })
          .sort({ createdAt: -1 })
          .limit(200)
          .toArray();

        const users = rawUsers.map((u) => ({
          id: String(u._id),
          name: u.name,
          email: u.email,
          role: u.role,
          isActive: u.isActive !== false,
          createdAt: u.createdAt,
        }));

        return res.json({ users });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.patch(
    "/admin/users/:id",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        if (!ObjectId.isValid(req.params.id)) {
          return res.status(400).json({ error: "validation.invalidInput" });
        }
        if (typeof req.body?.isActive !== "boolean") {
          return res.status(400).json({ error: "validation.invalidInput" });
        }

        const db = await getDb();
        const updated = await db
          .collection<UserEntity>("users")
          .findOneAndUpdate(
            { _id: new ObjectId(req.params.id), role: { $ne: "admin" } },
            { $set: { isActive: req.body.isActive } },
            { returnDocument: "after", projection: { passwordHash: 0 } },
          );
        if (!updated) {
          return res.status(404).json({ error: "errors.unknown" });
        }

        return res.json({
          user: {
            id: String(updated._id),
            name: updated.name,
            email: updated.email,
            role: updated.role,
            isActive: updated.isActive !== false,
            createdAt: updated.createdAt,
          },
        });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  return router;
}
