import assert from "node:assert/strict";
import crypto from "node:crypto";
import { after, before, describe, it } from "node:test";
import { ObjectId } from "mongodb";

import { ENV } from "../../../../core/config/env.js";
import { getDb } from "../../../../core/database/mongo.client.js";
import { verifyToken } from "../../../../core/security/token.service.js";
import {
  LESSON_ROUTES,
  type LessonSessionSnapshotDto,
} from "../../contracts/index.js";
import {
  apiRequest,
  createLessonTestEnv,
  type LessonTestEnv,
} from "../helpers/test-harness.js";
import { expectWsRejected } from "../helpers/ws-test-helpers.js";

function b64u(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj))
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function forgeSignedJwt(header: unknown, payload: unknown): string {
  const h = b64u(header);
  const p = b64u(payload);
  const sig = crypto
    .createHmac("sha256", ENV.jwtSecret)
    .update(`${h}.${p}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `${h}.${p}.${sig}`;
}

describe("Security: Core Auth Revocation, JWT Hardening & HTTP Headers", () => {
  let env: LessonTestEnv;
  let sessionId = "";

  before(async () => {
    env = await createLessonTestEnv("coresec");
    const res = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/circles/${env.circleId}/lessons/start`,
      env.teacher.token,
      { prepopulateQueue: true },
    );
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    sessionId = res.body.data.snapshot.session.id;
  });

  after(async () => {
    await env.cleanup();
  });

  it("rejects JWTs with non-HS256 alg or missing exp claim", () => {
    const noAlg = forgeSignedJwt(
      { alg: "none", typ: "JWT" },
      {
        sub: env.student1.id,
        email: env.student1.email,
        name: env.student1.name,
        role: "student",
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
    );
    assert.equal(verifyToken(noAlg), null);

    const noExp = forgeSignedJwt(
      { alg: "HS256", typ: "JWT" },
      {
        sub: env.student1.id,
        email: env.student1.email,
        name: env.student1.name,
        role: "student",
      },
    );
    assert.equal(verifyToken(noExp), null);
  });

  it("immediately revokes suspended user's valid JWT on REST and WebSocket", async () => {
    const db = await getDb();
    await db
      .collection("users")
      .updateOne(
        { _id: new ObjectId(env.student3.id) },
        { $set: { isActive: false } },
      );

    const restRes = await fetch(`${env.baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${env.student3.token}` },
    });
    assert.equal(restRes.status, 401);

    const wsRejected = await expectWsRejected(
      `${env.wsBaseUrl}${LESSON_ROUTES.WS_PATH}?sessionId=${sessionId}&token=${env.student3.token}`,
    );
    assert.equal(wsRejected, true);
  });

  it("sets strict security headers and hides X-Powered-By", async () => {
    const res = await fetch(`${env.baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-powered-by"), null);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.ok(res.headers.get("content-security-policy")?.includes("default-src 'none'"));
    assert.ok(res.headers.get("permissions-policy"));
    assert.equal(res.headers.get("cross-origin-resource-policy"), "same-site");
  });

  it("blocks non-admin access to /admin/users with 403", async () => {
    const res = await fetch(`${env.baseUrl}/admin/users`, {
      headers: { Authorization: `Bearer ${env.student1.token}` },
    });
    assert.equal(res.status, 403);
  });
});
