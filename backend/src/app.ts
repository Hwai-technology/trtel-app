import http from "node:http";
import express, { type Express } from "express";
import cors from "cors";

import { ENV } from "./core/config/env.js";
import {
  createRateLimiter,
  RATE_LIMIT_TIERS,
} from "./core/middlewares/rate-limit.middleware.js";
import { securityMiddleware } from "./core/middlewares/security.middleware.js";
import { createAdminUsersRouter } from "./features/admin/admin-users.routes.js";
import { createAppVersionRouter } from "./features/admin/app-version.routes.js";
import { createAuthRouter } from "./features/auth/auth.routes.js";
import { createCircleRequestsRouter } from "./features/circles/circle-requests.routes.js";
import { createCirclesRouter } from "./features/circles/circles.routes.js";
import { CirclesRealtimeGateway } from "./features/circles/circles-ws.gateway.js";
import { createHealthRouter } from "./features/health/health.routes.js";
import {
  createLiveLessonsModule,
  type LiveLessonsModule,
} from "./features/live-lessons/live-lessons.module.js";
import type { LessonWebSocketGateway } from "./features/live-lessons/websocket/gateway/lesson-ws.gateway.js";
import { createQuestionsRouter } from "./features/knowledge/questions.routes.js";
import { createRemindersRouter } from "./features/knowledge/reminders.routes.js";
import { createProxyRouter } from "./features/proxy/proxy.routes.js";
import { createSyncRouter } from "./features/sync/sync.routes.js";

export interface AppRuntime {
  app: Express;
  server: http.Server;
  lessonGateway: LessonWebSocketGateway;
  circlesGateway: CirclesRealtimeGateway;
}

export function createApp(
  liveLessons: LiveLessonsModule = createLiveLessonsModule(),
  circlesGateway: CirclesRealtimeGateway = new CirclesRealtimeGateway(),
): Express {
  const app = express();
  app.disable("x-powered-by");

  const corsOptions =
    ENV.isProduction && ENV.corsOrigins.length > 0
      ? { origin: ENV.corsOrigins, credentials: false }
      : {};
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "256kb" }));
  app.use(createRateLimiter(RATE_LIMIT_TIERS.PUBLIC_READ));
  app.use("/auth/login", createRateLimiter(RATE_LIMIT_TIERS.AUTH_STRICT));
  app.use("/auth/register", createRateLimiter(RATE_LIMIT_TIERS.AUTH_STRICT));
  app.use(
    "/auth/forgot-password",
    createRateLimiter(RATE_LIMIT_TIERS.AUTH_STRICT),
  );
  app.use(
    "/auth/reset-password",
    createRateLimiter(RATE_LIMIT_TIERS.AUTH_STRICT),
  );
  app.use("/auth/refresh", createRateLimiter(RATE_LIMIT_TIERS.PRIVATE_STANDARD));
  app.use("/admin", createRateLimiter(RATE_LIMIT_TIERS.SENSITIVE_MUTATION));
  app.use("/sync", createRateLimiter(RATE_LIMIT_TIERS.PRIVATE_STANDARD));
  app.use(securityMiddleware);

  app.use(createHealthRouter());
  app.use(createAppVersionRouter());
  app.use(createAuthRouter());
  app.use(createAdminUsersRouter());
  app.use(createCirclesRouter(circlesGateway));
  app.use(createCircleRequestsRouter(circlesGateway));
  app.use(liveLessons.router);
  app.use(createSyncRouter());
  app.use(createQuestionsRouter());
  app.use(createRemindersRouter());
  app.use(createProxyRouter());

  return app;
}

export function createAppServer(): AppRuntime {
  const liveLessons = createLiveLessonsModule();
  const circlesGateway = new CirclesRealtimeGateway();
  const app = createApp(liveLessons, circlesGateway);
  const server = http.createServer(app as unknown as http.RequestListener);
  liveLessons.gateway.attach(server);
  circlesGateway.attach(server);
  return { app, server, lessonGateway: liveLessons.gateway, circlesGateway };
}
