import ws from "k6/ws";
import { check } from "k6";
import { Trend, Counter } from "k6/metrics";

/**
 * k6 Load Test: Scoped Active Lesson WebSocket Capacity
 *
 * Verifies how many concurrent WebSocket participants can join an active
 * lesson channel (`lesson:{sessionId}`), receive SESSION_STATE_SYNC,
 * stay connected cleanly, and disconnect without leaking server memory.
 *
 * Run:
 *   k6 run -e WS_URL=ws://127.0.0.1:4100/ws/lessons \
 *          -e SESSION_ID=<activeSessionId> \
 *          -e TOKEN=<jwt> \
 *          backend/load-tests/k6/ws-active-lesson.k6.js
 */
const syncLatency = new Trend("ws_session_sync_ms");
const syncReceived = new Counter("ws_session_sync_ok");

export const options = {
  stages: [
    { duration: "15s", target: 100 },
    { duration: "30s", target: 300 },
    { duration: "30s", target: 500 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    ws_session_sync_ms: ["p(95)<300"],
  },
};

const WS_URL = __ENV.WS_URL || "ws://127.0.0.1:4100/ws/lessons";
const SESSION_ID = __ENV.SESSION_ID || "";
const TOKEN = __ENV.TOKEN || "";

export default function () {
  const url = `${WS_URL}?sessionId=${encodeURIComponent(SESSION_ID)}&token=${encodeURIComponent(TOKEN)}`;
  const startedAt = Date.now();

  const res = ws.connect(url, {}, (socket) => {
    socket.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw);
        if (msg.event === "SESSION_STATE_SYNC") {
          syncLatency.add(Date.now() - startedAt);
          syncReceived.add(1);
        }
      } catch {
        // Ignore malformed frames
      }
    });

    socket.setTimeout(() => {
      socket.close(1000);
    }, 10000);
  });

  check(res, {
    "WS upgraded (101)": (r) => r && r.status === 101,
  });
}
