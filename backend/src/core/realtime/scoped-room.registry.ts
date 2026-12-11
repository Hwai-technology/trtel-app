import WebSocket, { type WsSocket } from "ws";

export interface ScopedRoomClient<TUser extends { id: string }> {
  socket: WsSocket;
  user: TUser;
  roomId: string;
  channel: string;
  isAlive: boolean;
  lastActivityAt: number;
  eventTimestamps: number[];
}

/**
 * Reusable, strictly scoped WebSocket room registry for the backend.
 * - Keeps minimal in-memory room references ONLY while clients are actively connected.
 * - Immediately deletes empty rooms and supports heartbeat/idle sweeping.
 */
export class ScopedRoomRegistry<TUser extends { id: string }, TEvent> {
  private readonly rooms = new Map<string, Set<ScopedRoomClient<TUser>>>();

  constructor(
    private readonly channelPrefix: string,
    private readonly idleTimeoutMs: number,
  ) {}

  channelFor(roomId: string): string {
    return `${this.channelPrefix}${roomId}`;
  }

  add(client: ScopedRoomClient<TUser>): void {
    let room = this.rooms.get(client.channel);
    if (!room) {
      room = new Set();
      this.rooms.set(client.channel, room);
    }
    room.add(client);
  }

  remove(client: ScopedRoomClient<TUser>): void {
    const room = this.rooms.get(client.channel);
    if (!room) return;
    room.delete(client);
    if (room.size === 0) this.rooms.delete(client.channel);
  }

  sendToClient(client: ScopedRoomClient<TUser>, event: TEvent): void {
    if (client.socket.readyState !== WebSocket.OPEN) return;
    try {
      client.socket.send(JSON.stringify(event));
    } catch {
      this.remove(client);
    }
  }

  broadcast(roomId: string, events: TEvent[]): void {
    if (events.length === 0) return;
    const room = this.rooms.get(this.channelFor(roomId));
    if (!room || room.size === 0) return;
    for (const event of events) {
      const serialized = JSON.stringify(event);
      for (const client of room) {
        if (client.socket.readyState === WebSocket.OPEN) {
          try {
            client.socket.send(serialized);
          } catch {
            this.remove(client);
          }
        }
      }
    }
  }

  closeRoom(
    roomId: string,
    finalEvents: TEvent[] = [],
    closeCode = 1000,
    reason = "Session closed",
  ): void {
    const key = this.channelFor(roomId);
    const room = this.rooms.get(key);
    if (!room) return;
    this.broadcast(roomId, finalEvents);
    for (const client of Array.from(room)) {
      try {
        client.socket.close(closeCode, reason);
      } catch {
        client.socket.terminate();
      }
    }
    room.clear();
    this.rooms.delete(key);
  }

  sweepIdle(): void {
    const now = Date.now();
    for (const [channel, clients] of this.rooms.entries()) {
      for (const client of clients) {
        if (!client.isAlive || now - client.lastActivityAt > this.idleTimeoutMs) {
          client.socket.terminate();
          this.remove(client);
          continue;
        }
        client.isAlive = false;
        try {
          client.socket.ping();
        } catch {
          client.socket.terminate();
          this.remove(client);
        }
      }
      if (clients.size === 0) this.rooms.delete(channel);
    }
  }

  getConnectedUserIds(roomId: string): ReadonlySet<string> {
    const room = this.rooms.get(this.channelFor(roomId));
    const ids = new Set<string>();
    if (!room) return ids;
    for (const client of room) {
      if (client.socket.readyState === WebSocket.OPEN) ids.add(client.user.id);
    }
    return ids;
  }

  getActiveRoomCount(): number {
    return this.rooms.size;
  }

  getRoomConnectionCount(roomId: string): number {
    return this.rooms.get(this.channelFor(roomId))?.size ?? 0;
  }

  clearAll(closeCode = 1001): void {
    for (const [, room] of this.rooms.entries()) {
      for (const client of room) {
        try {
          client.socket.close(closeCode, "Shutdown");
        } catch {
          client.socket.terminate();
        }
      }
      room.clear();
    }
    this.rooms.clear();
  }
}
