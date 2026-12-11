import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import {
  QueueEntryStatus,
  type LessonSessionSnapshotDto,
} from "../../contracts/index.js";
import {
  apiRequest,
  createLessonTestEnv,
  type LessonTestEnv,
} from "../helpers/test-harness.js";

describe("Integration: Smart FIFO Queue & Skip Rules", () => {
  let env: LessonTestEnv;
  let sessionId = "";

  before(async () => {
    env = await createLessonTestEnv("fifo");
    const res = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/circles/${env.circleId}/lessons/start`,
      env.teacher.token,
      { prepopulateQueue: false },
    );
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    sessionId = res.body.data.snapshot.session.id;
  });

  after(async () => {
    await env.cleanup();
  });

  it("appends students in deterministic FIFO order", async () => {
    for (const s of [env.student1, env.student2, env.student3]) {
      const res = await apiRequest(
        env.baseUrl,
        "POST",
        `/lessons/${sessionId}/join`,
        s.token,
      );
      assert.equal(res.status, 200);
    }

    const snap = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "GET",
      `/lessons/${sessionId}`,
      env.teacher.token,
    );
    assert.equal(snap.body.success, true);
    assert.deepEqual(
      snap.body.data.snapshot.queue.map((q) => [q.studentId, q.queuePosition]),
      [
        [env.student1.id, 1],
        [env.student2.id, 2],
        [env.student3.id, 3],
      ],
    );
  });

  it("prohibits duplicate queue entries idempotently", async () => {
    const dup = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/join`,
      env.student1.token,
    );
    assert.equal(dup.status, 200);
    assert.equal(dup.body.success, true);
    assert.equal(dup.body.data.snapshot.queue.length, 3);
    assert.equal(dup.body.data.snapshot.queue[0].queuePosition, 1);
  });

  it("skips the currently notified student and frees turn", async () => {
    await apiRequest(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/next`,
      env.teacher.token,
    );
    const skip = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/skip`,
      env.teacher.token,
    );
    assert.equal(skip.status, 200);
    assert.equal(skip.body.success, true);
    assert.equal(skip.body.data.snapshot.queue[0].status, QueueEntryStatus.SKIPPED);
    assert.equal(skip.body.data.snapshot.session.currentStudentId, null);
  });
});
