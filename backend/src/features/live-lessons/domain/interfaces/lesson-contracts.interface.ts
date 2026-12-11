import type {
  LessonServerEventEnvelope,
  LessonSessionSnapshotDto,
} from "../../contracts/index.js";
import type { UserRole } from "../../../auth/user.entity.js";

export interface LessonActor {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface LessonMutationResult {
  snapshot: LessonSessionSnapshotDto;
  events: LessonServerEventEnvelope[];
  notifyStudentIds?: string[];
  targetStudentId?: string;
  closed?: boolean;
}

export interface LessonEventPublisher {
  broadcastEvents(sessionId: string, events: LessonServerEventEnvelope[]): void;
  closeRoom(sessionId: string, finalEvents?: LessonServerEventEnvelope[]): void;
  getConnectedUserIds(sessionId: string): ReadonlySet<string>;
}

export interface LessonNotificationMessage {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export interface LessonNotificationProvider {
  registerToken(userId: string, token: string): Promise<void>;
  notifyOfflineUsers(
    userIds: string[],
    connectedUserIds: ReadonlySet<string>,
    message: LessonNotificationMessage,
  ): Promise<{ sent: number; skippedConnected: number }>;
}
