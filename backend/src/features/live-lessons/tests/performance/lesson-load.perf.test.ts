import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { ObjectId } from "mongodb";

import { getDb } from "../../../../core/database/mongo.client.js";
import { hashPassword } from "../../../../core/security/password.service.js";
import { signToken } from "../../../../core/security/token.service.js";
import {
  LESSON_ROUTES,
  LessonServerEventType,
  type LessonSessionSnapshotDto,
} from "../../contracts/index.js";
import {
  apiRequest,
  createLessonTestEnv,
  type LessonTestEnv,
  type TestActor,
} from "../helpers/test-harness.js";
import { openLessonWs, waitForWsEvent } from "../helpers/ws-test-helpers.js";

const LOAD_STUDENTS_COUNT = Number(process.env.PERF_USERS || 100);

function percentile(values: number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Math.round(sorted[idx] * 10) / 10;
}

describe(`Performance: ${LOAD_STUDENTS_COUNT} Concurrent Live Lesson Participants`, () => {
  let env: LessonTestEnv;
  let sessionId = "";
  const bulkStudents: TestActor[] = [];
  const bulkIds: ObjectId[] = [];

  before(async () => {
    env = await createLessonTestEnv("perf");
    const db = await getDb();
    const passHash = hashPassword("PerfPass123!");
    const now = Date.now();

    const userDocs = [];
    const reqDocs = [];
    for (let i = 0; i < LOAD_STUDENTS_COUNT; i += 1) {
      const _id = new ObjectId();
      const email = `perf_${now}_${i}@tarteel.test`;
      const name = `Perf Student ${i + 1}`;
      bulkIds.push(_id);
      userDocs.push({
        _id,
        name,
        email,
        passwordHash: passHash,
        role: "student",
        isActive: true,
        createdAt: now,
      });
      reqDocs.push({
        circleId: env.circleId,
        userId: String(_id),
        userName: name,
        userEmail: email,
        status: "accepted",
        requestedAt: now + i,
      });
      bulkStudents.push({
        id: String(_id),
        email,
        name,
        role: "student",
        token: signToken({ _id, email, name, role: "student" }),
      });
    }

    await db.collection("users").insertMany(userDocs);
    await db.collection("circle_requests").insertMany(reqDocs);

    const start = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/circles/${env.circleId}/lessons/start`,
      env.teacher.token,
      { prepopulateQueue: false },
    );
    assert.equal(start.status, 201);
    assert.equal(start.body.success, true);
    sessionId = start.body.data.snapshot.session.id;
  });

  after(async () => {
    const db = await getDb();
    if (bulkIds.length > 0) {
      await db.collection("users").deleteMany({ _id: { $in: bulkIds } });
    }
    await env.cleanup();
  });

  it(`handles ${LOAD_STUDENTS_COUNT} concurrent FIFO joins + WS connections + broadcast + clean memory release`, async () => {
    const heapBeforeMb = process.memoryUsage().heapUsed / (1024 * 1024);

    // 1. Concurrent REST FIFO queue joins
    const joinStart = performance.now();
    const joinLatencies: number[] = [];
    const joinResults = await Promise.all(
      bulkStudents.map(async (student, idx) => {
        const t0 = performance.now();
        const res = await fetch(`${env.baseUrl}/lessons/${sessionId}/join`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${student.token}`,
            "x-forwarded-for": `10.0.${Math.floor(idx / 250)}.${(idx % 250) + 1}`,
          },
        });
        joinLatencies.push(performance.now() - t0);
        return { status: res.status };
      }),
    );
    const joinTotalMs = performance.now() - joinStart;
    assert.equal(
      joinResults.filter((r) => r.status === 200).length,
      LOAD_STUDENTS_COUNT,
    );

    // 2. Concurrent scoped WebSocket connections
    const wsStart = performance.now();
    const wsLatencies: number[] = [];
    const sockets = await Promise.all(
      bulkStudents.map(async (student) => {
        const t0 = performance.now();
        const conn = await openLessonWs(
          `${env.wsBaseUrl}${LESSON_ROUTES.WS_PATH}?sessionId=${sessionId}&token=${student.token}`,
        );
        await waitForWsEvent(
          conn.messages,
          (m) => m.event === LessonServerEventType.SESSION_STATE_SYNC,
        );
        wsLatencies.push(performance.now() - t0);
        return conn;
      }),
    );
    const wsTotalMs = performance.now() - wsStart;
    assert.equal(
      env.runtime.lessonGateway.getRoomConnectionCount(sessionId),
      LOAD_STUDENTS_COUNT,
    );

    // 3. Broadcast TURN_ASSIGNED to all connected participants
    const bcastStart = performance.now();
    const nextRes = await apiRequest(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/next`,
      env.teacher.token,
    );
    assert.equal(nextRes.status, 200);
    await Promise.all(
      sockets.map((s) =>
        waitForWsEvent(
          s.messages,
          (m) => m.event === LessonServerEventType.TURN_ASSIGNED,
        ),
      ),
    );
    const bcastMs = performance.now() - bcastStart;
    const heapPeakMb = process.memoryUsage().heapUsed / (1024 * 1024);

    // 4. End lesson and verify 0 leaked sockets & 0 active rooms
    await apiRequest(env.baseUrl, "POST", `/lessons/${sessionId}/end`, env.teacher.token);
    await new Promise((r) => setTimeout(r, 150));
    assert.equal(env.runtime.lessonGateway.getRoomConnectionCount(sessionId), 0);
    assert.equal(env.runtime.lessonGateway.getActiveRoomCount(), 0);

    const deltaMb = Math.max(0, heapPeakMb - heapBeforeMb);
    const kbPerUser = (deltaMb * 1024) / LOAD_STUDENTS_COUNT;

    console.log(
      `\n[PERF REPORT | ${LOAD_STUDENTS_COUNT} Concurrent Users]\n` +
        `  REST FIFO Join: p50=${percentile(joinLatencies, 50)}ms, p95=${percentile(joinLatencies, 95)}ms, total=${Math.round(joinTotalMs)}ms (${Math.round((LOAD_STUDENTS_COUNT / joinTotalMs) * 1000)} req/s)\n` +
        `  WS Connect+Sync: p50=${percentile(wsLatencies, 50)}ms, p95=${percentile(wsLatencies, 95)}ms, total=${Math.round(wsTotalMs)}ms\n` +
        `  Broadcast to ${LOAD_STUDENTS_COUNT} sockets: ${Math.round(bcastMs * 10) / 10}ms\n` +
        `  Heap Delta: +${deltaMb.toFixed(2)} MB (~${kbPerUser.toFixed(1)} KB/user) | Leaked sockets: 0\n`,
    );
  });
});
