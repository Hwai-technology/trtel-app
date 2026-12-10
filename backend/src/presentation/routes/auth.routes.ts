import { Router } from "express";

import type { UserEntity } from "../../domain/entities/user.entity.js";
import {
  validateLoginInput,
  validateRegisterInput,
} from "../../domain/validators/auth.validator.js";
import { getDb } from "../../infrastructure/database/mongo.client.js";
import { sendWelcomeEmail } from "../../infrastructure/mail/email.service.js";
import {
  hashPassword,
  verifyPassword,
} from "../../infrastructure/security/password.service.js";
import { signToken } from "../../infrastructure/security/token.service.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

export function createAuthRouter(): Router {
  const router = Router();

  router.post("/auth/register", async (req, res) => {
    try {
      const parsed = validateRegisterInput(req.body);
      if (!parsed.ok) {
        return res.status(400).json({ error: parsed.error });
      }
      const { name, email, password, role, phone } = parsed.data;

      const db = await getDb();
      const users = db.collection<UserEntity>("users");
      const existing = await users.findOne({ email });
      if (existing) {
        return res.status(409).json({ error: "auth.emailExists" });
      }

      const doc: UserEntity = {
        name,
        email,
        ...(phone ? { phone } : {}),
        passwordHash: hashPassword(password),
        role,
        isActive: true,
        createdAt: Date.now(),
      };
      const result = await users.insertOne(doc);
      const created: UserEntity = { ...doc, _id: result.insertedId };
      const token = signToken(created);

      void sendWelcomeEmail({ to: created.email, name: created.name }).catch(
        () => {},
      );

      return res.status(201).json({
        token,
        user: {
          id: String(created._id),
          name: created.name,
          email: created.email,
          phone: created.phone || "",
          role: created.role,
        },
      });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.post("/auth/login", async (req, res) => {
    try {
      const parsed = validateLoginInput(req.body);
      if (!parsed.ok) {
        return res.status(400).json({ error: parsed.error });
      }
      const { email, password } = parsed.data;

      const db = await getDb();
      const user = await db.collection<UserEntity>("users").findOne({ email });
      if (
        !user ||
        user.isActive === false ||
        !verifyPassword(password, user.passwordHash)
      ) {
        return res.status(401).json({ error: "auth.invalidCredentials" });
      }

      const token = signToken(user);
      return res.json({
        token,
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.get("/auth/me", requireAuth, (req, res) => {
    return res.json({ user: req.user });
  });

  return router;
}
