import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { after, before, describe, it } from "node:test";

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

describe("Security: Scoped WebSocket Auth & Global Socket Prohibition", () => {
  let env: LessonTestEnv;
  let sessionId = "";

  before(async () => {
    env = await createLessonTestEnv("security");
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

  it("rejects non-enrolled outsider, invalid JWT, and non-lesson WS paths", async () => {
    const wsPath = LESSON_ROUTES.WS_PATH;
    assert.equal(
      await expectWsRejected(
        `${env.wsBaseUrl}${wsPath}?sessionId=${sessionId}&token=${env.outsider.token}`,
      ),
      true,
    );
    assert.equal(
      await expectWsRejected(
        `${env.wsBaseUrl}${wsPath}?sessionId=${sessionId}&token=bad.jwt.token`,
      ),
      true,
    );
    assert.equal(
      await expectWsRejected(
        `${env.wsBaseUrl}/ws/global?token=${env.teacher.token}`,
      ),
      true,
    );
  });

  it("proves no WebSocket exists in frontend outside lesson-ws-client.ts", () => {
    const frontendSrc = path.resolve(process.cwd(), "../src");
    const wsUsages: string[] = [];

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry.name)) {
          if (/\bnew\s+WebSocket\s*\(/.test(fs.readFileSync(full, "utf8"))) {
            wsUsages.push(path.relative(frontendSrc, full));
          }
        }
      }
    };

    walk(frontendSrc);
    assert.deepEqual(wsUsages, ["core/realtime/ScopedWebSocketService.ts"]);
  });
});
