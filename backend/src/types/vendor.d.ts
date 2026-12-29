declare module "express" {
  export interface Request {
    params: Record<string, string>;
    query: Record<string, string | string[] | undefined>;
    body: Record<string, unknown>;
    headers: Record<string, string | string[] | undefined>;
    socket?: { remoteAddress?: string };
    user?: {
      id: string;
      email: string;
      name: string;
      role: "admin" | "teacher" | "student";
    };
  }

  export interface Response {
    status(code: number): Response;
    json(body: unknown): Response;
    setHeader(name: string, value: string): Response;
  }

  export type NextFunction = (err?: unknown) => void;

  export type RequestHandler = (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => void | Response | Promise<void | Response>;

  export interface Router {
    use(handler: RequestHandler | Router): Router;
    use(path: string, handler: RequestHandler | Router): Router;
    get(path: string, ...handlers: RequestHandler[]): Router;
    post(path: string, ...handlers: RequestHandler[]): Router;
    patch(path: string, ...handlers: RequestHandler[]): Router;
    delete(path: string, ...handlers: RequestHandler[]): Router;
  }

  export interface Express extends Router {
    disable(setting: string): Express;
    listen(port: number, host: string, callback?: () => void): void;
  }

  interface ExpressFactory {
    (): Express;
    json(options?: { limit?: string }): RequestHandler;
    Router(): Router;
  }

  const express: ExpressFactory;
  export function json(options?: { limit?: string }): RequestHandler;
  export function Router(): Router;
  export default express;
}

declare module "cors" {
  import type { RequestHandler } from "express";
  export default function cors(options?: Record<string, unknown>): RequestHandler;
}

declare module "nodemailer" {
  export interface MailOptions {
    from: string;
    to: string;
    subject: string;
    text: string;
    html?: string;
  }

  export interface SentMessageInfo {
    messageId?: string;
  }

  export interface Transporter {
    sendMail(options: MailOptions): Promise<SentMessageInfo>;
  }

  export function createTransport(config: {
    host: string;
    port: number;
    secure: boolean;
    auth: { user: string; pass: string };
  }): Transporter;
}

declare module "ws" {
  import type { IncomingMessage } from "node:http";
  import type { Duplex } from "node:stream";

  export interface WsSocket {
    readyState: number;
    OPEN: number;
    send(data: string): void;
    ping(): void;
    close(code?: number, reason?: string): void;
    terminate(): void;
    on(event: "message", listener: (data: Buffer | string) => void): this;
    on(event: "close", listener: (code: number, reason: Buffer) => void): this;
    on(event: "pong", listener: () => void): this;
    on(event: "error", listener: (err: Error) => void): this;
  }

  export interface WsServer {
    clients: Set<WsSocket>;
    on(
      event: "connection",
      listener: (socket: WsSocket, request: IncomingMessage) => void,
    ): this;
    handleUpgrade(
      request: IncomingMessage,
      socket: Duplex,
      head: Buffer,
      callback: (ws: WsSocket) => void,
    ): void;
    emit(event: "connection", ws: WsSocket, request: IncomingMessage): boolean;
    close(callback?: () => void): void;
  }

  export interface WsConstructor {
    readonly OPEN: number;
    readonly Server?: new (options?: { noServer?: boolean; path?: string }) => WsServer;
    readonly WebSocketServer?: new (options?: {
      noServer?: boolean;
      path?: string;
    }) => WsServer;
  }

  const WebSocket: WsConstructor;
  export default WebSocket;
}
