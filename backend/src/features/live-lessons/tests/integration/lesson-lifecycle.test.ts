import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import {
  LessonStatus,
  type LessonSessionSnapshotDto,
} from "../../contracts/index.js";
import {
  apiRequest,
  createLessonTestEnv,
  type LessonTestEnv,
} from "../helpers/test-harness.js";

describe("Integration: Lesson Lifecycle (Start, Pause, Resume, End)", () => {
  let env: LessonTestEnv;
  let sessionId = "";

  before(async () => {
    env = await createLessonTestEnv("lifecycle");
  });

  after(async () => {
    await env.cleanup();
  });

  it("starts a lesson with auto Google Meet link and ACTIVE status", async () => {
    const res = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/circles/${env.circleId}/lessons/start`,
      env.teacher.token,
      { prepopulateQueue: true, turnTimeoutSeconds: 45 },
    );
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    sessionId = res.body.data.snapshot.session.id;
    assert.equal(res.body.data.snapshot.session.status, LessonStatus.ACTIVE);
    assert.match(
      res.body.data.snapshot.session.meetingUrl,
      /^https:\/\/meet\.jit\.si\/tarteel-[a-f0-9]{10}$/,
    );
  });

  it("pauses lesson, blocks NEXT_STUDENT while paused, then resumes", async () => {
    const pause = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/pause`,
      env.teacher.token,
    );
    assert.equal(pause.status, 200);
    assert.equal(pause.body.success, true);
    assert.equal(pause.body.data.snapshot.session.status, LessonStatus.PAUSED);

    const blocked = await apiRequest(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/next`,
      env.teacher.token,
    );
    assert.equal(blocked.status, 409);

    const resume = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/resume`,
      env.teacher.token,
    );
    assert.equal(resume.status, 200);
    assert.equal(resume.body.success, true);
    assert.equal(resume.body.data.snapshot.session.status, LessonStatus.ACTIVE);
  });

  it("ends lesson and marks session COMPLETED", async () => {
    const end = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/end`,
      env.teacher.token,
    );
    assert.equal(end.status, 200);
    assert.equal(end.body.success, true);
    assert.equal(end.body.data.snapshot.session.status, LessonStatus.COMPLETED);
  });
});
