export type ScopedWsConnectionState =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "closed";

export interface ScopedWsConfig<TServerEvent> {
  url: string;
  baseReconnectDelayMs?: number;
  maxReconnectDelayMs?: number;
  maxReconnectAttempts?: number;
  normalCloseCodes?: readonly number[];
  onOpen?: (sendRaw: (payload: string) => void) => void;
  onStateChange?: (state: ScopedWsConnectionState) => void;
  onEvent?: (event: TServerEvent) => void;
  shouldReconnect?: () => Promise<boolean>;
}

/**
 * Reusable, STRICTLY SCOPED event-driven WebSocket service for the frontend.
 * - Never instantiated globally; each active feature screen creates and disposes its own instance.
 * - Supports typed event listeners, exponential backoff reconnection, and full cleanup on dispose().
 */
export class ScopedWebSocketService<TServerEvent, TClientEvent = unknown> {
  private ws: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private attempt = 0;
  private disposed = false;
  private readonly listeners = new Set<(event: TServerEvent) => void>();

  constructor(private readonly config: ScopedWsConfig<TServerEvent>) {}

  subscribe(listener: (event: TServerEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  connect(): void {
    if (this.disposed) return;
    this.clearSocketOnly();
    this.config.onStateChange?.(
      this.attempt > 0 ? "reconnecting" : "connecting",
    );

    const ws = new WebSocket(this.config.url);
    this.ws = ws;

    ws.onopen = () => {
      if (this.disposed) {
        ws.close(1000, "Disposed");
        return;
      }
      this.attempt = 0;
      this.config.onStateChange?.("connected");
      this.config.onOpen?.((raw) => this.sendRaw(raw));
    };

    ws.onmessage = (msg) => {
      if (this.disposed) return;
      try {
        const parsed = JSON.parse(String(msg.data)) as TServerEvent;
        this.config.onEvent?.(parsed);
        for (const listener of this.listeners) {
          listener(parsed);
        }
      } catch {
        // Ignore malformed frames
      }
    };

    ws.onerror = () => {
      if (__DEV__ && this.attempt === 0) {
        console.warn("[ScopedWebSocketService] WebSocket connection unavailable");
      }
    };

    ws.onclose = (ev) => {
      if (this.disposed) return;
      this.ws = null;
      const closeCodes = this.config.normalCloseCodes ?? [1000];
      if (closeCodes.includes(ev.code)) {
        this.config.onStateChange?.("closed");
        return;
      }
      this.scheduleReconnect();
    };
  }

  send(payload: TClientEvent): void {
    this.sendRaw(JSON.stringify(payload));
  }

  private sendRaw(raw: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    try {
      this.ws.send(raw);
    } catch {
      // Ignore transient send error
    }
  }

  private scheduleReconnect(): void {
    const maxAttempts = this.config.maxReconnectAttempts;
    if (typeof maxAttempts === "number" && this.attempt >= maxAttempts) {
      this.config.onStateChange?.("disconnected");
      return;
    }
    this.config.onStateChange?.("reconnecting");
    const base = this.config.baseReconnectDelayMs ?? 1000;
    const max = this.config.maxReconnectDelayMs ?? 15_000;
    const delay = Math.min(max, base * Math.pow(2, this.attempt));
    this.attempt += 1;

    this.reconnectTimer = setTimeout(() => {
      const check = this.config.shouldReconnect
        ? this.config.shouldReconnect()
        : Promise.resolve(true);
      void check.then((ok) => {
        if (!this.disposed && ok) {
          this.connect();
        } else if (!this.disposed) {
          this.config.onStateChange?.("disconnected");
        }
      });
    }, delay);
  }

  reconnectNow(): void {
    if (this.disposed) return;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) return;
    this.attempt = 0;
    this.connect();
  }

  private clearSocketOnly(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    const ws = this.ws;
    this.ws = null;
    if (!ws) return;
    ws.onopen = null;
    ws.onmessage = null;
    ws.onerror = null;
    ws.onclose = null;
    if (
      ws.readyState === WebSocket.OPEN ||
      ws.readyState === WebSocket.CONNECTING
    ) {
      try {
        ws.close(1000, "Closing scoped WebSocket");
      } catch {
        // Ignore close errors
      }
    }
  }

  dispose(): void {
    this.disposed = true;
    this.listeners.clear();
    this.clearSocketOnly();
  }
}
