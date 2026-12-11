import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import type { LessonSessionSnapshotDto } from "../../contracts/index.js";
import {
  apiRequest,
  createLessonTestEnv,
  type LessonTestEnv,
} from "../helpers/test-harness.js";

const BATCH_SIZE = Number(process.env.API_PERF_BATCH || 50);

interface EndpointMetric {
  name: string;
  requests: number;
  ok: number;
  p50Ms: number;
  p95Ms: number;
  reqPerSec: number;
}

function pct(values: number[], p: number): number {
  const s = [...values].sort((a, b) => a - b);
  const idx = Math.min(s.length - 1, Math.floor((p / 100) * s.length));
  return Math.round(s[idx] * 10) / 10;
}

async function benchEndpoint(
  baseUrl: string,
  name: string,
  method: "GET" | "POST",
  route: string,
  token?: string,
  body?: unknown,
): Promise<EndpointMetric> {
  const latencies: number[] = [];
  let ok = 0;
  const started = performance.now();

  await Promise.all(
    Array.from({ length: BATCH_SIZE }, async (_, idx) => {
      const t0 = performance.now();
      const headers: Record<string, string> = {
        Accept: "application/json",
        "x-forwarded-for": `10.10.${Math.floor(idx / 250)}.${(idx % 250) + 1}`,
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body !== undefined) headers["Content-Type"] = "application/json";

      const res = await fetch(`${baseUrl}${route}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      latencies.push(performance.now() - t0);
      if (res.status >= 200 && res.status < 300) ok += 1;
    }),
  );

  const totalMs = Math.max(1, performance.now() - started);
  return {
    name,
    requests: BATCH_SIZE,
    ok,
    p50Ms: pct(latencies, 50),
    p95Ms: pct(latencies, 95),
    reqPerSec: Math.round((BATCH_SIZE / totalMs) * 1000),
  };
}

describe("Performance: Full-API Benchmark & Smart Rate-Limit Enforcement", () => {
  let env: LessonTestEnv;
  let sessionId = "";

  before(async () => {
    env = await createLessonTestEnv("fullapi");
    const start = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/circles/${env.circleId}/lessons/start`,
      env.teacher.token,
      { prepopulateQueue: true },
    );
    assert.equal(start.status, 201);
    assert.equal(start.body.success, true);
    sessionId = start.body.data.snapshot.session.id;
  });

  after(async () => {
    await env.cleanup();
  });

  it(`benchmarks all public & private APIs (${BATCH_SIZE} concurrent requests each)`, async () => {
    const metrics: EndpointMetric[] = [
      await benchEndpoint(env.baseUrl, "GET /health", "GET", "/health"),
      await benchEndpoint(env.baseUrl, "GET /app/version", "GET", "/app/version"),
      await benchEndpoint(env.baseUrl, "GET /circles", "GET", "/circles"),
      await benchEndpoint(env.baseUrl, "GET /questions", "GET", "/questions"),
      await benchEndpoint(env.baseUrl, "GET /reminders", "GET", "/reminders"),
      await benchEndpoint(env.baseUrl, "GET /auth/me", "GET", "/auth/me", env.student1.token),
      await benchEndpoint(env.baseUrl, "GET /circle-requests", "GET", "/circle-requests", env.student1.token),
      await benchEndpoint(
        env.baseUrl,
        "POST /sync/bookmarks",
        "POST",
        "/sync/bookmarks",
        env.student1.token,
        { schemaVersion: 1, payload: { items: [] } },
      ),
      await benchEndpoint(
        env.baseUrl,
        "GET /circles/:id/active-lesson",
        "GET",
        `/circles/${env.circleId}/active-lesson`,
        env.student1.token,
      ),
      await benchEndpoint(
        env.baseUrl,
        "GET /lessons/:sessionId",
        "GET",
        `/lessons/${sessionId}`,
        env.student1.token,
      ),
    ];

    for (const m of metrics) {
      assert.equal(m.ok, BATCH_SIZE, `${m.name} had failed requests`);
    }

    console.log("\n[FULL-API PERFORMANCE REPORT]");
    for (const m of metrics) {
      console.log(
        `  ${m.name.padEnd(32)} | p50=${String(m.p50Ms).padStart(5)}ms | p95=${String(m.p95Ms).padStart(5)}ms | ${m.reqPerSec} req/s`,
      );
    }
  });

  it("enforces AUTH_STRICT rate limit (15 req/min per IP) with 429 + Retry-After", async () => {
    const attackerIp = "198.51.100.77";
    let blockedStatus = 0;
    let retryAfter: string | null = null;

    for (let i = 0; i < 18; i += 1) {
      const res = await fetch(`${env.baseUrl}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": attackerIp,
        },
        body: JSON.stringify({ email: "nobody@tarteel.app", password: "wrong" }),
      });
      if (res.status === 429) {
        blockedStatus = 429;
        retryAfter = res.headers.get("retry-after");
        break;
      }
    }

    assert.equal(blockedStatus, 429);
    assert.ok(retryAfter && Number(retryAfter) >= 1);
  });
});
