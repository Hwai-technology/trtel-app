import { getWsBaseUrl } from "@/constants/api";
import {
  ScopedWebSocketService,
  type ScopedWsConnectionState,
} from "@/core/realtime/ScopedWebSocketService";

import {
  CIRCLES_WS_PATH,
  type CircleEventEnvelope,
} from "./circles.events";

export interface CirclesWsClientCallbacks {
  onEvent: (envelope: CircleEventEnvelope) => void;
  onStateChange?: (state: ScopedWsConnectionState) => void;
}

const CLIENT_PING_INTERVAL_MS = 45_000;

/**
 * Authenticated realtime WebSocket client for Maqraa circle membership & catalog events.
 * Uses ScopedWebSocketService with automatic backoff reconnection and full cleanup on dispose().
 */
export class CirclesRealtimeClient {
  private readonly service: ScopedWebSocketService<
    CircleEventEnvelope,
    { event: "ping" }
  >;
  private pingTimer: ReturnType<typeof setInterval> | null = null;

  constructor(token: string, callbacks: CirclesWsClientCallbacks) {
    const url = `${getWsBaseUrl()}${CIRCLES_WS_PATH}?token=${encodeURIComponent(token)}`;
    this.service = new ScopedWebSocketService<
      CircleEventEnvelope,
      { event: "ping" }
    >({
      url,
      baseReconnectDelayMs: 1500,
      maxReconnectDelayMs: 20_000,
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
    this.service.connect();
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
    this.stopPing();
    this.service.dispose();
  }
}
