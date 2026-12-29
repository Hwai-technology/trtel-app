import { getWsBaseUrl } from "@/constants/api";
import {
  ScopedWebSocketService,
  type ScopedWsConnectionState,
} from "@/core/realtime/ScopedWebSocketService";
import {
  getServiceStatus,
  subscribeServiceStatus,
} from "@/services/serviceStatusBus";
import { isJwtExpired } from "@/utils/jwt";

import {
  CIRCLES_WS_PATH,
  type CircleEventEnvelope,
} from "./circles.events";

export interface CirclesWsClientCallbacks {
  onEvent: (envelope: CircleEventEnvelope) => void;
  onStateChange?: (state: ScopedWsConnectionState) => void;
}

const CLIENT_PING_INTERVAL_MS = 45_000;
const MAX_RECONNECT_ATTEMPTS = 5;

/**
 * Authenticated realtime WebSocket client for Maqraa circle membership & catalog events.
 * Uses ScopedWebSocketService with bounded exponential backoff, automatic recovery when
 * the backend returns online, and full cleanup on dispose().
 */
export class CirclesRealtimeClient {
  private readonly service: ScopedWebSocketService<
    CircleEventEnvelope,
    { event: "ping" }
  >;
  private readonly token: string;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private unsubStatus: (() => void) | null = null;

  constructor(token: string, callbacks: CirclesWsClientCallbacks) {
    this.token = token;
    const url = `${getWsBaseUrl()}${CIRCLES_WS_PATH}?token=${encodeURIComponent(token)}`;
    this.service = new ScopedWebSocketService<
      CircleEventEnvelope,
      { event: "ping" }
    >({
      url,
      baseReconnectDelayMs: 2000,
      maxReconnectDelayMs: 30_000,
      maxReconnectAttempts: MAX_RECONNECT_ATTEMPTS,
      shouldReconnect: async () =>
        !isJwtExpired(this.token) && getServiceStatus() === "online",
      onOpen: () => {
        this.startPing();
      },
      onStateChange: (state) => {
        if (state !== "connected") {
          this.stopPing();
        }
        callbacks.onStateChange?.(state);
      },
      onEvent: callbacks.onEvent,
    });
  }

  connect(): void {
    if (isJwtExpired(this.token)) return;
    if (getServiceStatus() === "online") {
      this.service.connect();
    }
    this.unsubStatus = subscribeServiceStatus((next) => {
      if (next === "online" && !isJwtExpired(this.token)) {
        this.service.reconnectNow();
      }
    });
  }

  private startPing(): void {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      this.service.send({ event: "ping" });
    }, CLIENT_PING_INTERVAL_MS);
  }

  private stopPing(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  dispose(): void {
    this.unsubStatus?.();
    this.unsubStatus = null;
    this.stopPing();
    this.service.dispose();
  }
}
