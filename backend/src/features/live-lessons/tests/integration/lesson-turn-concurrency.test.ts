import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import {
  LessonErrorCode,
  QueueEntryStatus,
  type LessonSessionSnapshotDto,
} from "../../contracts/index.js";
import {
  apiRequest,
  createLessonTestEnv,
  type LessonTestEnv,
} from "../helpers/test-harness.js";

describe("Integration: Turn Concurrency & Student Acceptance", () => {
  let env: LessonTestEnv;
  let sessionId = "";

  before(async () => {
    env = await createLessonTestEnv("concurrency");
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

  it("atomically assigns only ONE turn under concurrent NEXT_STUDENT calls", async () => {
    const nextUrl = `/lessons/${sessionId}/next`;
    const results = await Promise.all([
      apiRequest<{ snapshot: LessonSessionSnapshotDto }>(env.baseUrl, "POST", nextUrl, env.teacher.token),
      apiRequest<{ snapshot: LessonSessionSnapshotDto }>(env.baseUrl, "POST", nextUrl, env.teacher.token),
      apiRequest<{ snapshot: LessonSessionSnapshotDto }>(env.baseUrl, "POST", nextUrl, env.teacher.token),
    ]);

    const ok = results.filter((r) => r.status === 200);
    const conflicts = results.filter((r) => r.status === 409);
    assert.equal(ok.length, 1);
    assert.equal(conflicts.length, 2);
    assert.equal(ok[0].body.success, true);
    assert.equal(ok[0].body.data.snapshot.session.currentStudentId, env.student1.id);
  });

  it("rejects another student attempting to accept an assigned turn (403)", async () => {
    const res = await apiRequest(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/accept-turn`,
      env.student2.token,
    );
    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, LessonErrorCode.NOT_YOUR_TURN);
  });

  it("allows assigned student to accept (idempotently) and finish reading", async () => {
    const acc = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/accept-turn`,
      env.student1.token,
    );
    assert.equal(acc.status, 200);
    assert.equal(acc.body.success, true);
    assert.equal(acc.body.data.snapshot.queue[0].status, QueueEntryStatus.READING);

    const dup = await apiRequest(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/accept-turn`,
      env.student1.token,
    );
    assert.equal(dup.status, 200);

    const fin = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/finish-turn`,
      env.student1.token,
    );
    assert.equal(fin.status, 200);
    assert.equal(fin.body.success, true);
    assert.equal(fin.body.data.snapshot.queue[0].status, QueueEntryStatus.FINISHED);
    assert.equal(fin.body.data.snapshot.session.currentStudentId, null);
  });
});
