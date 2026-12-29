import type { IncomingMessage, Server as HttpServer } from "node:http";
import type { Duplex } from "node:stream";
import WebSocket, { type WsServer, type WsSocket } from "ws";

import { isUserAccountActive } from "../../core/middlewares/auth.middleware.js";
import { verifyToken } from "../../core/security/token.service.js";
import {
  CIRCLES_WS_PATH,
  CircleEventType,
  createCircleEvent,
  type CircleEventEnvelope,
} from "./circles.events.js";

interface CircleWsClient {
  socket: WsSocket;
  userId: string;
  role: string;
  isAlive: boolean;
  lastActivityAt: number;
}

const HEARTBEAT_INTERVAL_MS = 30_000;
const IDLE_TIMEOUT_MS = 180_000;

/**
 * Authenticated WebSocket gateway for real-time Maqraa circle events (/ws/circles).
 * - Verifies JWT + active account on every upgrade.
 * - Scopes membership event delivery strictly to authorized users (target student, circle teacher, admins).
 * - Cleans up sockets and empty user sets immediately on disconnect.
 */
export class CirclesRealtimeGateway {
  private readonly wss: WsServer;
  private readonly userClients = new Map<string, Set<CircleWsClient>>();
  private readonly adminClients = new Set<CircleWsClient>();
  private readonly allClients = new Set<CircleWsClient>();
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private attachedServer: HttpServer | null = null;
  private upgradeListener:
    | ((req: IncomingMessage, socket: Duplex, head: Buffer) => void)
    | null = null;

  constructor() {
    const WsServerCtor = WebSocket.WebSocketServer ?? WebSocket.Server;
    if (!WsServerCtor) {
      throw new Error("WebSocket server constructor is unavailable");
    }
    this.wss = new WsServerCtor({ noServer: true });
  }

  attach(server: HttpServer): void {
    this.attachedServer = server;
    this.upgradeListener = (req, socket, head) => {
      const pathname = new URL(req.url || "", "http://localhost").pathname;
      if (pathname !== CIRCLES_WS_PATH) return;
      void this.onUpgrade(req, socket, head);
    };
    server.on("upgrade", this.upgradeListener);

    this.heartbeatTimer = setInterval(
      () => this.sweepIdle(),
      HEARTBEAT_INTERVAL_MS,
    );
    this.heartbeatTimer.unref?.();
  }

  private async onUpgrade(
    req: IncomingMessage,
    socket: Duplex,
    head: Buffer,
  ): Promise<void> {
    const parsedUrl = new URL(req.url || "", "http://localhost");
    const authHeader =
      typeof req.headers.authorization === "string"
        ? req.headers.authorization
        : "";
    const bearer = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const token = bearer || (parsedUrl.searchParams.get("token") || "").trim();

    if (!token) {
      socket.write("HTTP/1.1 401 Missing credentials\r\nConnection: close\r\n\r\n");
      socket.destroy();
      return;
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      socket.write("HTTP/1.1 401 Invalid or expired token\r\nConnection: close\r\n\r\n");
      socket.destroy();
      return;
    }

    const active = await isUserAccountActive(decoded.sub);
    if (!active) {
      socket.write("HTTP/1.1 401 Account suspended\r\nConnection: close\r\n\r\n");
      socket.destroy();
      return;
    }

    this.wss.handleUpgrade(req, socket, head, (ws) => {
      const client: CircleWsClient = {
        socket: ws,
        userId: decoded.sub,
        role: decoded.role,
        isAlive: true,
        lastActivityAt: Date.now(),
      };
      this.addClient(client);

      this.sendRaw(
        client,
        JSON.stringify(
          createCircleEvent(CircleEventType.CONNECTED, {
            userId: client.userId,
            role: client.role,
          }),
        ),
      );

      ws.on("pong", () => {
        client.isAlive = true;
        client.lastActivityAt = Date.now();
      });

      ws.on("message", (raw) => {
        client.isAlive = true;
        client.lastActivityAt = Date.now();
        try {
          const parsed = JSON.parse(String(raw)) as { event?: string };
          if (parsed?.event === "ping") {
            this.sendRaw(client, JSON.stringify({ event: "pong", timestamp: Date.now() }));
          }
        } catch {
          // Ignore malformed client frames
        }
      });

      ws.on("close", () => this.removeClient(client));
      ws.on("error", () => this.removeClient(client));
    });
  }

  private addClient(client: CircleWsClient): void {
    let set = this.userClients.get(client.userId);
    if (!set) {
      set = new Set();
      this.userClients.set(client.userId, set);
    }
    set.add(client);
    this.allClients.add(client);
    if (client.role === "admin") {
      this.adminClients.add(client);
    }
  }

  private removeClient(client: CircleWsClient): void {
    this.allClients.delete(client);
    this.adminClients.delete(client);
    const set = this.userClients.get(client.userId);
    if (set) {
      set.delete(client);
      if (set.size === 0) {
        this.userClients.delete(client.userId);
      }
    }
  }

  private sendRaw(client: CircleWsClient, serialized: string): void {
    if (client.socket.readyState !== WebSocket.OPEN) return;
    try {
      client.socket.send(serialized);
    } catch {
      this.removeClient(client);
    }
  }

  /**
   * Emits a circle event strictly to specified authorized user IDs (plus connected admins).
   * Deduplicates client sockets so a recipient never receives duplicate frames.
   */
  emitToUsers(
    userIds: (string | undefined | null)[],
    envelope: CircleEventEnvelope,
    includeAdmins = true,
  ): void {
    const targets = new Set<CircleWsClient>();
    for (const id of userIds) {
      if (!id) continue;
      const set = this.userClients.get(id);
      if (set) {
        for (const c of set) targets.add(c);
      }
    }
    if (includeAdmins) {
      for (const adminClient of this.adminClients) {
        targets.add(adminClient);
      }
    }
    if (targets.size === 0) return;

    const serialized = JSON.stringify(envelope);
    for (const client of targets) {
      this.sendRaw(client, serialized);
    }
  }

  /**
   * Broadcasts public circle catalog updates (circle created / activated / paused)
   * to all authenticated connected users.
   */
  broadcastAll(envelope: CircleEventEnvelope): void {
    if (this.allClients.size === 0) return;
    const serialized = JSON.stringify(envelope);
    for (const client of this.allClients) {
      this.sendRaw(client, serialized);
    }
  }

  private sweepIdle(): void {
    const now = Date.now();
    for (const client of Array.from(this.allClients)) {
      if (!client.isAlive || now - client.lastActivityAt > IDLE_TIMEOUT_MS) {
        try {
          client.socket.terminate();
        } catch {
          // Ignore terminate error
        }
        this.removeClient(client);
        continue;
      }
      client.isAlive = false;
      try {
        client.socket.ping();
      } catch {
        this.removeClient(client);
      }
    }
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
    for (const client of Array.from(this.allClients)) {
      try {
        client.socket.close(1001, "Shutdown");
      } catch {
        client.socket.terminate();
      }
    }
    this.allClients.clear();
    this.adminClients.clear();
    this.userClients.clear();
    this.wss.close();
  }
}
