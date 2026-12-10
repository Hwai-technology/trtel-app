import express, { type Express } from "express";
import cors from "cors";

import { createRateLimiter } from "./presentation/middlewares/rate-limit.middleware.js";
import { securityMiddleware } from "./presentation/middlewares/security.middleware.js";
import { createAdminUsersRouter } from "./presentation/routes/admin-users.routes.js";
import { createAppVersionRouter } from "./presentation/routes/app-version.routes.js";
import { createAuthRouter } from "./presentation/routes/auth.routes.js";
import { createCircleRequestsRouter } from "./presentation/routes/circle-requests.routes.js";
import { createCirclesRouter } from "./presentation/routes/circles.routes.js";
import { createHealthRouter } from "./presentation/routes/health.routes.js";
import { createProxyRouter } from "./presentation/routes/proxy.routes.js";
import { createQuestionsRouter } from "./presentation/routes/questions.routes.js";
import { createRemindersRouter } from "./presentation/routes/reminders.routes.js";
import { createSyncRouter } from "./presentation/routes/sync.routes.js";

export function createApp(): Express {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "256kb" }));
  app.use(createRateLimiter({ windowMs: 60_000, maxRequests: 120 }));
  app.use("/auth", createRateLimiter({ windowMs: 60_000, maxRequests: 25 }));
  app.use(securityMiddleware);

  app.use(createHealthRouter());
  app.use(createAppVersionRouter());
  app.use(createAuthRouter());
  app.use(createAdminUsersRouter());
  app.use(createCirclesRouter());
  app.use(createCircleRequestsRouter());
  app.use(createSyncRouter());
  app.use(createQuestionsRouter());
  app.use(createRemindersRouter());
  app.use(createProxyRouter());

  return app;
}
