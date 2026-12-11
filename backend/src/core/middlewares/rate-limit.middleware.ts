import type { NextFunction, Request, RequestHandler, Response } from "express";

interface RateBucket {
  count: number;
  resetAt: number;
}

export type RateLimitKeyMode = "ip" | "userOrIp";

export interface RateLimiterOptions {
  windowMs?: number;
  maxRequests?: number;
  keyMode?: RateLimitKeyMode;
  tierName?: string;
}

export const RATE_LIMIT_TIERS = {
  AUTH_STRICT: {
    windowMs: 60_000,
    maxRequests: 15,
    keyMode: "ip" as const,
    tierName: "auth-strict",
  },
  PUBLIC_READ: {
    windowMs: 60_000,
    maxRequests: 180,
    keyMode: "ip" as const,
    tierName: "public-read",
  },
  PRIVATE_STANDARD: {
    windowMs: 60_000,
    maxRequests: 120,
    keyMode: "userOrIp" as const,
    tierName: "private-standard",
  },
  SENSITIVE_MUTATION: {
    windowMs: 60_000,
    maxRequests: 45,
    keyMode: "userOrIp" as const,
    tierName: "sensitive-mutation",
  },
} as const;

function extractClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)
    ?.split(",")[0]
    .trim();
  return first || req.socket?.remoteAddress || "unknown";
}

/**
 * Smart per-tier sliding-window rate limiter:
 * - Isolated bucket map per limiter instance (zero cross-tier interference).
 * - Uses `userId` for authenticated routes so users behind shared Wi-Fi NAT do not block each other.
 * - Periodically prunes expired buckets to prevent unbounded memory growth.
 * - Sets standard `RateLimit-*` and `Retry-After` response headers.
 */
export function createRateLimiter(options: RateLimiterOptions = {}): RequestHandler {
  const buckets = new Map<string, RateBucket>();
  const windowMs = options.windowMs ?? 60_000;
  const maxRequests = options.maxRequests ?? 60;
  const keyMode = options.keyMode ?? "ip";
  let lastPruneAt = Date.now();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    if (now - lastPruneAt > windowMs && buckets.size > 500) {
      for (const [k, b] of buckets.entries()) {
        if (now > b.resetAt) buckets.delete(k);
      }
      lastPruneAt = now;
    }

    const key =
      keyMode === "userOrIp" && req.user?.id
        ? `u:${req.user.id}`
        : `ip:${extractClientIp(req)}`;

    let bucket = buckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      bucket = { count: 1, resetAt: now + windowMs };
      buckets.set(key, bucket);
    } else {
      bucket.count += 1;
    }

    const remaining = Math.max(0, maxRequests - bucket.count);
    const resetSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.setHeader("RateLimit-Limit", String(maxRequests));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(resetSeconds));

    if (bucket.count > maxRequests) {
      res.setHeader("Retry-After", String(resetSeconds));
      return res.status(429).json({
        success: false,
        error: {
          code: "errors.rateLimited",
          message: "Too many requests. Please slow down.",
          details: null,
        },
      });
    }

    return next();
  };
}
