import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import {
  LESSON_ROUTES,
  LessonServerEventType,
  LessonStatus,
  QueueEntryStatus,
  type LessonSessionSnapshotDto,
} from "../../contracts/index.js";
import {
  apiRequest,
  createLessonTestEnv,
  type LessonTestEnv,
} from "../helpers/test-harness.js";
import {
  expectWsRejected,
  openLessonWs,
  waitForWsEvent,
} from "../helpers/ws-test-helpers.js";

describe("WebSocket: Disconnect, Reconnect Sync & Room Memory Release", () => {
  let env: LessonTestEnv;
  let sessionId = "";

  before(async () => {
    env = await createLessonTestEnv("ws_life");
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

  it("preserves queue position on disconnect, releases room, and syncs on reconnect", async () => {
    const url = `${env.wsBaseUrl}${LESSON_ROUTES.WS_PATH}?sessionId=${sessionId}&token=${env.student1.token}`;
    const conn1 = await openLessonWs(url);
    await waitForWsEvent(
      conn1.messages,
      (m) => m.event === LessonServerEventType.SESSION_STATE_SYNC,
    );
    assert.equal(env.runtime.lessonGateway.getRoomConnectionCount(sessionId), 1);

    conn1.ws.close(1000, "Leaving screen");
    await new Promise((r) => setTimeout(r, 100));
    assert.equal(env.runtime.lessonGateway.getRoomConnectionCount(sessionId), 0);
    assert.equal(env.runtime.lessonGateway.getActiveRoomCount(), 0);

    const snap = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "GET",
      `/lessons/${sessionId}`,
      env.student1.token,
    );
    assert.equal(snap.body.success, true);
    assert.equal(snap.body.data.snapshot.queue[0].queuePosition, 1);
    assert.equal(snap.body.data.snapshot.queue[0].status, QueueEntryStatus.WAITING);

    const conn2 = await openLessonWs(url);
    await waitForWsEvent(
      conn2.messages,
      (m) => m.event === LessonServerEventType.SESSION_STATE_SYNC,
    );

    await apiRequest(env.baseUrl, "POST", `/lessons/${sessionId}/next`, env.teacher.token);
    const notif = await waitForWsEvent(
      conn2.messages,
      (m) => m.event === LessonServerEventType.TURN_NOTIFICATION,
    );
    assert.equal((notif.payload as { studentId?: string }).studentId, env.student1.id);

    conn2.ws.close(1000, "Done");
    await new Promise((r) => setTimeout(r, 100));
    assert.equal(env.runtime.lessonGateway.getRoomConnectionCount(sessionId), 0);
  });

  it("closes all sockets and releases memory when lesson ends", async () => {
    const tConn = await openLessonWs(
      `${env.wsBaseUrl}${LESSON_ROUTES.WS_PATH}?sessionId=${sessionId}&token=${env.teacher.token}`,
    );
    const sConn = await openLessonWs(
      `${env.wsBaseUrl}${LESSON_ROUTES.WS_PATH}?sessionId=${sessionId}&token=${env.student2.token}`,
    );
    assert.equal(env.runtime.lessonGateway.getRoomConnectionCount(sessionId), 2);

    const endRes = await apiRequest<{ snapshot: LessonSessionSnapshotDto }>(
      env.baseUrl,
      "POST",
      `/lessons/${sessionId}/end`,
      env.teacher.token,
    );
    assert.equal(endRes.status, 200);
    assert.equal(endRes.body.success, true);
    assert.equal(endRes.body.data.snapshot.session.status, LessonStatus.COMPLETED);

    await waitForWsEvent(
      sConn.messages,
      (m) => m.event === LessonServerEventType.LESSON_COMPLETED,
    );
    await new Promise((r) => setTimeout(r, 100));
    assert.equal(env.runtime.lessonGateway.getRoomConnectionCount(sessionId), 0);
    assert.equal(env.runtime.lessonGateway.getActiveRoomCount(), 0);
    assert.equal(
      await expectWsRejected(
        `${env.wsBaseUrl}${LESSON_ROUTES.WS_PATH}?sessionId=${sessionId}&token=${env.student2.token}`,
      ),
      true,
    );
    tConn.ws.close();
    sConn.ws.close();
  });
});
