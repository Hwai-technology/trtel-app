import type { Router } from "express";

import { MeetingService } from "../../core/meetings/meeting.service.js";
import { LessonSnapshotService } from "./application/services/lesson-snapshot.service.js";
import { AssignTurnUseCase } from "./application/use-cases/assign-turn.use-case.js";
import { JoinLeaveQueueUseCase } from "./application/use-cases/join-leave-queue.use-case.js";
import { ManageLessonLifecycleUseCase } from "./application/use-cases/manage-lesson-lifecycle.use-case.js";
import { SkipStudentUseCase } from "./application/use-cases/skip-student.use-case.js";
import { StartLessonUseCase } from "./application/use-cases/start-lesson.use-case.js";
import { StudentTurnUseCase } from "./application/use-cases/student-turn.use-case.js";
import { ExpoPushNotificationProvider } from "./infrastructure/notifications/expo-push.notification.provider.js";
import { LessonQueueRepository } from "./infrastructure/repositories/lesson-queue.repository.js";
import { LessonSessionRepository } from "./infrastructure/repositories/lesson-session.repository.js";
import { LessonAuthorizationPolicy } from "./policies/lesson-authorization.policy.js";
import { LessonLifecycleController } from "./presentation/controllers/lesson-lifecycle.controller.js";
import { LessonTurnController } from "./presentation/controllers/lesson-turn.controller.js";
import { createLiveLessonsRouter } from "./presentation/routes/live-lessons.routes.js";
import { LessonWebSocketGateway } from "./websocket/gateway/lesson-ws.gateway.js";
import { LessonWsAuthGuard } from "./websocket/guards/lesson-ws-auth.guard.js";
import { LessonWsMessageHandler } from "./websocket/handlers/lesson-ws-message.handler.js";

export interface LiveLessonsModule {
  router: Router;
  gateway: LessonWebSocketGateway;
}

export function createLiveLessonsModule(): LiveLessonsModule {
  const sessionRepo = new LessonSessionRepository();
  const queueRepo = new LessonQueueRepository();
  const authPolicy = new LessonAuthorizationPolicy();
  const notifications = new ExpoPushNotificationProvider();
  const meetingService = new MeetingService();

  const snapshotService = new LessonSnapshotService(
    sessionRepo,
    queueRepo,
    authPolicy,
  );
  const startUseCase = new StartLessonUseCase(
    sessionRepo,
    queueRepo,
    authPolicy,
    snapshotService,
    meetingService,
  );
  const lifecycleUseCase = new ManageLessonLifecycleUseCase(
    sessionRepo,
    queueRepo,
    authPolicy,
    snapshotService,
  );
  const joinLeaveUseCase = new JoinLeaveQueueUseCase(
    sessionRepo,
    queueRepo,
    authPolicy,
    snapshotService,
  );
  const assignTurnUseCase = new AssignTurnUseCase(
    sessionRepo,
    queueRepo,
    authPolicy,
    snapshotService,
  );
  const skipStudentUseCase = new SkipStudentUseCase(
    sessionRepo,
    queueRepo,
    authPolicy,
    snapshotService,
  );
  const studentTurnUseCase = new StudentTurnUseCase(
    sessionRepo,
    queueRepo,
    authPolicy,
    snapshotService,
  );

  const authGuard = new LessonWsAuthGuard(snapshotService);
  const messageHandler = new LessonWsMessageHandler(
    snapshotService,
    joinLeaveUseCase,
    studentTurnUseCase,
  );
  const gateway = new LessonWebSocketGateway(authGuard, messageHandler);

  const lifecycleController = new LessonLifecycleController(
    snapshotService,
    startUseCase,
    lifecycleUseCase,
    gateway,
    notifications,
  );
  const turnController = new LessonTurnController(
    joinLeaveUseCase,
    assignTurnUseCase,
    skipStudentUseCase,
    studentTurnUseCase,
    gateway,
    notifications,
  );

  const router = createLiveLessonsRouter(lifecycleController, turnController);
  return { router, gateway };
}
