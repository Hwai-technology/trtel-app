import { LESSON_LIMITS, LESSON_ROUTES } from "../../contracts/index.js";
import { Router } from "express";

import { requireAuth } from "../../../../core/middlewares/auth.middleware.js";
import {
  createRateLimiter,
  RATE_LIMIT_TIERS,
} from "../../../../core/middlewares/rate-limit.middleware.js";
import type { LessonLifecycleController } from "../controllers/lesson-lifecycle.controller.js";
import type { LessonTurnController } from "../controllers/lesson-turn.controller.js";

export function createLiveLessonsRouter(
  lifecycle: LessonLifecycleController,
  turns: LessonTurnController,
): Router {
  const router = Router();
  const sensitiveLimiter = createRateLimiter(
    RATE_LIMIT_TIERS.SENSITIVE_MUTATION,
  );

  router.post(
    LESSON_ROUTES.PUSH_TOKEN,
    requireAuth,
    lifecycle.registerPushToken,
  );
  router.get(
    "/lessons/my-active",
    requireAuth,
    lifecycle.getMyActiveLessons,
  );
  router.get(
    LESSON_ROUTES.ACTIVE_LESSON,
    requireAuth,
    lifecycle.getActiveForCircle,
  );
  router.post(
    LESSON_ROUTES.START_LESSON,
    requireAuth,
    sensitiveLimiter,
    lifecycle.startLesson,
  );

  const base = LESSON_ROUTES.SESSION_BASE;
  router.get(base, requireAuth, lifecycle.getSnapshot);
  router.post(`${base}/join`, requireAuth, turns.joinQueue);
  router.post(`${base}/leave`, requireAuth, turns.leaveQueue);
  router.post(`${base}/pause`, requireAuth, sensitiveLimiter, lifecycle.pauseLesson);
  router.post(`${base}/resume`, requireAuth, sensitiveLimiter, lifecycle.resumeLesson);
  router.post(`${base}/next`, requireAuth, sensitiveLimiter, turns.assignNext);
  router.post(
    `${base}/select/:studentId`,
    requireAuth,
    sensitiveLimiter,
    turns.selectStudent,
  );
  router.post(
    `${base}/renotify`,
    requireAuth,
    sensitiveLimiter,
    turns.renotifyCurrent,
  );
  router.post(`${base}/skip`, requireAuth, sensitiveLimiter, turns.skipStudent);
  router.post(`${base}/end`, requireAuth, sensitiveLimiter, lifecycle.endLesson);
  router.post(
    `${base}/accept-turn`,
    requireAuth,
    sensitiveLimiter,
    turns.acceptTurn,
  );
  router.post(
    `${base}/finish-turn`,
    requireAuth,
    sensitiveLimiter,
    turns.finishTurn,
  );

  return router;
}
