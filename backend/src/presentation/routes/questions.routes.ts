import crypto from "node:crypto";
import { Router } from "express";

import type { QuestionEntity } from "../../domain/entities/knowledge.entity.js";
import { validateQuestionInput } from "../../domain/validators/knowledge.validator.js";
import {
  cleanSafeString,
  hasInjectionPattern,
} from "../../domain/validators/sanitize.validator.js";
import { getDb } from "../../infrastructure/database/mongo.client.js";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";

/**
 * Privacy-preserving interactive questions routes:
 * - Admins manage creation/publishing/deletion.
 * - Regular users ONLY see published questions (with `correctAnswer` stripped).
 * - Answer submissions atomically increment aggregate counters ONLY — zero user tracking.
 */
export function createQuestionsRouter(): Router {
  const router = Router();

  router.get(
    "/admin/questions",
    requireAuth,
    requireRole("admin"),
    async (_req, res) => {
      try {
        const db = await getDb();
        const questions = await db
          .collection<QuestionEntity>("questions")
          .find({})
          .sort({ createdAt: -1 })
          .toArray();
        return res.json({ questions });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.post(
    "/admin/questions",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const parsed = validateQuestionInput(req.body);
        if (!parsed.ok) return res.status(400).json({ error: parsed.error });
        const now = Date.now();
        const doc: QuestionEntity = {
          id: crypto.randomBytes(4).toString("hex"),
          ...parsed.data,
          correctCount: 0,
          incorrectCount: 0,
          createdAt: now,
          updatedAt: now,
        };
        const db = await getDb();
        await db.collection<QuestionEntity>("questions").insertOne(doc);
        return res.status(201).json({ question: doc });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.patch(
    "/admin/questions/:id",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const id = cleanSafeString(req.params.id, 32);
        if (!id) return res.status(400).json({ error: "validation.invalidInput" });

        const updates: Partial<QuestionEntity> = { updatedAt: Date.now() };
        if (typeof req.body?.isPublished === "boolean") {
          updates.isPublished = req.body.isPublished;
        }
        if (req.body?.text !== undefined) {
          const parsed = validateQuestionInput(req.body);
          if (!parsed.ok) return res.status(400).json({ error: parsed.error });
          Object.assign(updates, parsed.data);
        }

        // Never allow direct mutation of aggregate counters
        delete updates.correctCount;
        delete updates.incorrectCount;

        const db = await getDb();
        const updated = await db
          .collection<QuestionEntity>("questions")
          .findOneAndUpdate(
            { id },
            { $set: updates },
            { returnDocument: "after" },
          );
        if (!updated) return res.status(404).json({ error: "errors.unknown" });
        return res.json({ question: updated });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.delete(
    "/admin/questions/:id",
    requireAuth,
    requireRole("admin"),
    async (req, res) => {
      try {
        const id = cleanSafeString(req.params.id, 32);
        const db = await getDb();
        await db.collection<QuestionEntity>("questions").deleteOne({ id });
        return res.json({ ok: true });
      } catch {
        return res.status(500).json({ error: "errors.serverError" });
      }
    },
  );

  router.get("/questions", async (_req, res) => {
    try {
      const db = await getDb();
      const questions = await db
        .collection<QuestionEntity>("questions")
        .find({ isPublished: true }, { projection: { correctAnswer: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
      return res.json({ questions });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  router.post("/questions/:id/answer", async (req, res) => {
    try {
      const id = cleanSafeString(req.params.id, 32);
      const answer = cleanSafeString(String(req.body?.answer ?? ""), 200);
      if (!id || !answer || hasInjectionPattern(answer)) {
        return res.status(400).json({ error: "validation.invalidInput" });
      }

      const db = await getDb();
      const question = await db
        .collection<QuestionEntity>("questions")
        .findOne({ id, isPublished: true });
      if (!question) {
        return res.status(404).json({ error: "errors.unknown" });
      }

      const isCorrect = answer === question.correctAnswer;
      const updated = await db
        .collection<QuestionEntity>("questions")
        .findOneAndUpdate(
          { id, isPublished: true },
          { $inc: isCorrect ? { correctCount: 1 } : { incorrectCount: 1 } },
          { returnDocument: "after" },
        );

      return res.json({
        isCorrect,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation || "",
        correctCount: updated?.correctCount ?? question.correctCount,
        incorrectCount: updated?.incorrectCount ?? question.incorrectCount,
      });
    } catch {
      return res.status(500).json({ error: "errors.serverError" });
    }
  });

  return router;
}
