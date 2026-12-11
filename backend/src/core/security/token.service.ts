import crypto from "node:crypto";

import { ENV } from "../config/env.js";
import type { TokenPayload, UserEntity } from "../../features/auth/user.entity.js";

function base64UrlEncode(input: string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(padded, "base64").toString("utf8");
}

export function signToken(user: Pick<UserEntity, "_id" | "email" | "name" | "role">): string {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const now = Math.floor(Date.now() / 1000);
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      iat: now,
      exp: now + ENV.tokenTtlSeconds,
    } satisfies TokenPayload),
  );
  const sig = crypto
    .createHmac("sha256", ENV.jwtSecret)
    .update(`${header}.${payload}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `${header}.${payload}.${sig}`;
}

const ALLOWED_ROLES = new Set(["admin", "teacher", "student"]);

export function verifyToken(token: string): TokenPayload | null {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;

  try {
    const parsedHeader = JSON.parse(base64UrlDecode(header)) as {
      alg?: string;
      typ?: string;
    };
    if (parsedHeader.alg !== "HS256" || parsedHeader.typ !== "JWT") {
      return null;
    }
  } catch {
    return null;
  }

  const expected = crypto
    .createHmac("sha256", ENV.jwtSecret)
    .update(`${header}.${payload}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(base64UrlDecode(payload)) as TokenPayload;
    const now = Math.floor(Date.now() / 1000);
    if (
      typeof decoded.sub !== "string" ||
      !decoded.sub ||
      typeof decoded.exp !== "number" ||
      decoded.exp <= now ||
      !ALLOWED_ROLES.has(decoded.role)
    ) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}
