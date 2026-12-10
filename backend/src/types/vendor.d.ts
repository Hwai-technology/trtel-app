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
  ) => void | Promise<void> | Response | Promise<Response>;

  export interface Router {
    use(handler: RequestHandler | Router): Router;
    use(path: string, handler: RequestHandler | Router): Router;
    get(path: string, ...handlers: RequestHandler[]): Router;
    post(path: string, ...handlers: RequestHandler[]): Router;
    patch(path: string, ...handlers: RequestHandler[]): Router;
    delete(path: string, ...handlers: RequestHandler[]): Router;
  }

  export interface Express extends Router {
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
