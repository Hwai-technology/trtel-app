import crypto from "node:crypto";
import { Router } from "express";
import { ObjectId } from "mongodb";

import type { UserEntity } from "./user.entity.js";
import {
  validateForgotPasswordInput,
  validateLoginInput,
  validateRegisterInput,
  validateResetPasswordInput,
} from "./auth.validator.js";
import { getDb } from "../../core/database/mongo.client.js";
import {
  resolveEmailLocale,
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
} from "../../core/mail/email.service.js";
import {
  hashPassword,
  verifyPassword,
} from "../../core/security/password.service.js";
import { signToken } from "../../core/security/token.service.js";
import { requireAuth } from "../../core/middlewares/auth.middleware.js";

interface PasswordResetEntity {
  _id?: ObjectId;
  email: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
  createdAt: number;
}

const RESET_CODE_TTL_MINUTES = 15;
const RESET_CODE_TTL_MS = RESET_CODE_TTL_MINUTES * 60 * 1000;
const RESET_MAX_ATTEMPTS = 5;

function hashResetCode(email: string, code: string): string {
  return crypto
    .createHash("sha256")
    .update(`${email.toLowerCase()}:${code}`)
    .digest("hex");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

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

      const emailLocale = resolveEmailLocale(
        req.body?.locale,
        req.headers["accept-language"],
      );
      void sendWelcomeEmail({
        to: created.email,
        name: created.name,
        locale: emailLocale,
      }).catch(() => {});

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
          phone: user.phone || "",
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

  /**
   * Re-validates the account in MongoDB and issues a fresh JWT token.
   * Used by biometric login to confirm the user is still active and extend the session safely.
   */
  router.post("/auth/refresh", requireAuth, async (req, res) => {
    try {
      const userId = req.user?.id;
      if (!userId || !ObjectId.isValid(userId)) {
        return res.status(401).json({ error: "auth.unauthorized" });
      }
      const db = await getDb();
      const user = await db
        .collection<UserEntity>("users")
        .findOne({ _id: new ObjectId(userId) });
      if (!user || user.isActive === false) {
        return res.status(401).json({ error: "auth.unauthorized" });
      }

      const token = signToken(user);
      return res.json({
        token,
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          phone: user.phone || "",
          role: user.role,
        },
      });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  /**
   * Step 1 of Forgot Password: generates a 6-digit numeric reset code,
   * persists its SHA-256 hash in MongoDB (15 min TTL), and emails the user.
   * Always returns 200 to avoid leaking whether an email address is registered.
   */
  router.post("/auth/forgot-password", async (req, res) => {
    try {
      const parsed = validateForgotPasswordInput(req.body);
      if (!parsed.ok) {
        return res.status(400).json({ error: parsed.error });
      }
      const { email } = parsed.data;

      const db = await getDb();
      const user = await db.collection<UserEntity>("users").findOne({ email });

      if (user && user.isActive !== false) {
        const code = String(crypto.randomInt(100000, 1000000));
        const now = Date.now();
        const resets = db.collection<PasswordResetEntity>("password_resets");

        await resets.updateOne(
          { email },
          {
            $set: {
              email,
              codeHash: hashResetCode(email, code),
              expiresAt: now + RESET_CODE_TTL_MS,
              attempts: 0,
              createdAt: now,
            },
          },
          { upsert: true },
        );

        const emailLocale = resolveEmailLocale(
          req.body?.locale,
          req.headers["accept-language"],
        );
        await sendPasswordResetEmail({
          to: user.email,
          name: user.name,
          code,
          expiresMinutes: RESET_CODE_TTL_MINUTES,
          locale: emailLocale,
        }).catch((err) => {
          console.error(
            "[auth:forgot-password] Failed to dispatch reset email:",
            err instanceof Error ? err.message : err,
          );
        });
      }

      return res.json({
        ok: true,
        expiresInMinutes: RESET_CODE_TTL_MINUTES,
      });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  /**
   * Step 2 of Forgot Password: verifies the 6-digit code, updates the password hash,
   * deletes the single-use reset record, and sends a confirmation email.
   */
  router.post("/auth/reset-password", async (req, res) => {
    try {
      const parsed = validateResetPasswordInput(req.body);
      if (!parsed.ok) {
        return res.status(400).json({ error: parsed.error });
      }
      const { email, code, newPassword } = parsed.data;

      const db = await getDb();
      const resets = db.collection<PasswordResetEntity>("password_resets");
      const record = await resets.findOne({ email });

      if (!record) {
        return res.status(400).json({ error: "auth.resetCodeInvalid" });
      }

      if (Date.now() > record.expiresAt) {
        await resets.deleteOne({ _id: record._id });
        return res.status(400).json({ error: "auth.resetCodeExpired" });
      }

      if (record.attempts >= RESET_MAX_ATTEMPTS) {
        await resets.deleteOne({ _id: record._id });
        return res.status(429).json({ error: "auth.resetTooManyAttempts" });
      }

      const expectedHash = hashResetCode(email, code);
      if (!timingSafeHexEqual(record.codeHash, expectedHash)) {
        await resets.updateOne(
          { _id: record._id },
          { $inc: { attempts: 1 } },
        );
        return res.status(400).json({ error: "auth.resetCodeInvalid" });
      }

      const users = db.collection<UserEntity>("users");
      const user = await users.findOne({ email });
      if (!user || user.isActive === false) {
        await resets.deleteOne({ _id: record._id });
        return res.status(400).json({ error: "auth.resetCodeInvalid" });
      }

      await users.updateOne(
        { _id: user._id },
        { $set: { passwordHash: hashPassword(newPassword) } },
      );
      await resets.deleteOne({ _id: record._id });

      const emailLocale = resolveEmailLocale(
        req.body?.locale,
        req.headers["accept-language"],
      );
      void sendPasswordChangedEmail({
        to: user.email,
        name: user.name,
        locale: emailLocale,
      }).catch(() => {});

      return res.json({ ok: true });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  return router;
}
