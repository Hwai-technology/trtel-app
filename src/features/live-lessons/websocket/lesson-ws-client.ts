import {
  ScopedWebSocketService,
  type ScopedWsConnectionState,
} from "@/core/realtime/ScopedWebSocketService";
import {
  LESSON_LIMITS,
  LESSON_WS_CLOSE_CODES,
  LessonClientEventType,
  type LessonClientEventEnvelope,
  type LessonServerEventEnvelope,
} from "@/features/live-lessons/contracts";

import { buildLessonWebSocketUrl } from "../services/lesson-http.client";

export type LessonConnectionState = ScopedWsConnectionState;

export interface LessonWsClientCallbacks {
  onStateChange: (state: LessonConnectionState) => void;
  onEvent: (envelope: LessonServerEventEnvelope) => void;
  onReconnectCheck: () => Promise<boolean>;
}

/**
 * Thin Live-Lessons adapter over the reusable ScopedWebSocketService.
 */
export class ScopedLessonWsClient {
  private readonly service: ScopedWebSocketService<
    LessonServerEventEnvelope,
    LessonClientEventEnvelope
  >;

  constructor(
    sessionId: string,
    token: string,
    callbacks: LessonWsClientCallbacks,
    autoJoinAsStudent = false,
  ) {
    this.service = new ScopedWebSocketService({
      url: buildLessonWebSocketUrl(sessionId, token),
      baseReconnectDelayMs: LESSON_LIMITS.WS_BASE_RECONNECT_DELAY_MS,
      maxReconnectDelayMs: LESSON_LIMITS.WS_MAX_RECONNECT_DELAY_MS,
      normalCloseCodes: [
        LESSON_WS_CLOSE_CODES.NORMAL,
        LESSON_WS_CLOSE_CODES.LESSON_ENDED,
      ],
      onOpen: () => {
        if (autoJoinAsStudent) {
          this.service.send({ event: LessonClientEventType.JOIN_LESSON });
        }
        this.service.send({
          event: LessonClientEventType.REQUEST_SESSION_STATE,
        });
      },
      onStateChange: callbacks.onStateChange,
      onEvent: callbacks.onEvent,
      shouldReconnect: callbacks.onReconnectCheck,
    });
  }

  connect(): void {
    this.service.connect();
  }

  dispose(): void {
    this.service.dispose();
  }
}
