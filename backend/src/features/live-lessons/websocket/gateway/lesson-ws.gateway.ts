import type { IncomingMessage, Server as HttpServer } from "node:http";
import type { Duplex } from "node:stream";
import WebSocket, { type WsServer } from "ws";

import {
  ScopedRoomRegistry,
  type ScopedRoomClient,
} from "../../../../core/realtime/scoped-room.registry.js";
import {
  LESSON_LIMITS,
  LESSON_ROUTES,
  LESSON_WS_CLOSE_CODES,
  LessonServerEventType,
  type LessonServerEventEnvelope,
} from "../../contracts/index.js";
import { createLessonServerEvent } from "../../application/services/lesson-event.factory.js";
import type {
  LessonActor,
  LessonEventPublisher,
} from "../../domain/interfaces/lesson-contracts.interface.js";
import type { LessonWsAuthGuard } from "../guards/lesson-ws-auth.guard.js";
import type { LessonWsMessageHandler } from "../handlers/lesson-ws-message.handler.js";

export class LessonWebSocketGateway implements LessonEventPublisher {
  private readonly wss: WsServer;
  private readonly registry: ScopedRoomRegistry<
    LessonActor,
    LessonServerEventEnvelope
  >;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private attachedServer: HttpServer | null = null;
  private upgradeListener:
    | ((req: IncomingMessage, socket: Duplex, head: Buffer) => void)
    | null = null;

  constructor(
    private readonly authGuard: LessonWsAuthGuard,
    private readonly messageHandler: LessonWsMessageHandler,
  ) {
    const WsServerCtor = WebSocket.WebSocketServer ?? WebSocket.Server;
    if (!WsServerCtor) {
      throw new Error("WebSocket server constructor is unavailable");
    }
    this.wss = new WsServerCtor({ noServer: true });
    this.registry = new ScopedRoomRegistry(
      LESSON_ROUTES.CHANNEL_PREFIX,
      LESSON_LIMITS.WS_IDLE_TIMEOUT_MS,
    );
  }

  attach(server: HttpServer): void {
    this.attachedServer = server;
    this.upgradeListener = (req, socket, head) => {
      void this.onUpgrade(req, socket, head);
    };
    server.on("upgrade", this.upgradeListener);

    this.heartbeatTimer = setInterval(
      () => this.registry.sweepIdle(),
      LESSON_LIMITS.WS_HEARTBEAT_INTERVAL_MS,
    );
    this.heartbeatTimer.unref?.();
  }

  private async onUpgrade(
    req: IncomingMessage,
    socket: Duplex,
    head: Buffer,
  ): Promise<void> {
    const pathname = new URL(req.url || "", "http://localhost").pathname;
    if (pathname === "/ws/circles") {
      return;
    }
    const auth = await this.authGuard.authenticateUpgrade(req);
    if (!auth.ok) {
      socket.write(
        `HTTP/1.1 ${auth.statusCode} ${auth.reason}\r\nConnection: close\r\n\r\n`,
      );
      socket.destroy();
      return;
    }

    this.wss.handleUpgrade(req, socket, head, (ws) => {
      const client: ScopedRoomClient<LessonActor> = {
        socket: ws,
        user: auth.actor,
        roomId: auth.sessionId,
        channel: this.registry.channelFor(auth.sessionId),
        isAlive: true,
        lastActivityAt: Date.now(),
        eventTimestamps: [],
      };
      this.registry.add(client);

      this.registry.sendToClient(
        client,
        createLessonServerEvent(
          auth.sessionId,
          auth.snapshot.session.sequence,
          LessonServerEventType.SESSION_STATE_SYNC,
          auth.snapshot,
        ),
      );

      ws.on("pong", () => {
        client.isAlive = true;
        client.lastActivityAt = Date.now();
      });

      ws.on("message", (raw) => {
        client.isAlive = true;
        client.lastActivityAt = Date.now();
        void this.messageHandler.handleRawMessage(
          {
            user: client.user,
            sessionId: client.roomId,
            eventTimestamps: client.eventTimestamps,
            send: (ev) => this.registry.sendToClient(client, ev),
          },
          raw,
          this,
        );
      });

      ws.on("close", () => this.registry.remove(client));
      ws.on("error", () => this.registry.remove(client));
    });
  }

  broadcastEvents(sessionId: string, events: LessonServerEventEnvelope[]): void {
    this.registry.broadcast(sessionId, events);
  }

  closeRoom(sessionId: string, finalEvents: LessonServerEventEnvelope[] = []): void {
    this.registry.closeRoom(
      sessionId,
      finalEvents,
      LESSON_WS_CLOSE_CODES.NORMAL,
      "Lesson completed",
    );
  }

  getConnectedUserIds(sessionId: string): ReadonlySet<string> {
    return this.registry.getConnectedUserIds(sessionId);
  }

  getActiveRoomCount(): number {
    return this.registry.getActiveRoomCount();
  }

  getRoomConnectionCount(sessionId: string): number {
    return this.registry.getRoomConnectionCount(sessionId);
  }

  shutdown(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.attachedServer && this.upgradeListener) {
      this.attachedServer.off("upgrade", this.upgradeListener);
      this.upgradeListener = null;
      this.attachedServer = null;
    }
    this.registry.clearAll(LESSON_WS_CLOSE_CODES.GOING_AWAY);
    this.wss.close();
  }
}
