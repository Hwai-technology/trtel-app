import http from "k6/http";
import { check, sleep } from "k6";

/**
 * k6 Load Test: Live Lesson REST Queue & Snapshot Endpoints
 *
 * Run:
 *   k6 run -e BASE_URL=http://127.0.0.1:4100 \
 *          -e SESSION_ID=<activeSessionId> \
 *          -e TOKEN=<jwt> \
 *          backend/load-tests/k6/rest-queue-load.k6.js
 */
export const options = {
  stages: [
    { duration: "15s", target: 50 },
    { duration: "30s", target: 150 },
    { duration: "30s", target: 300 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<250", "p(99)<500"],
  },
};

const BASE_URL = __ENV.BASE_URL || "http://127.0.0.1:4100";
const SESSION_ID = __ENV.SESSION_ID || "";
const TOKEN = __ENV.TOKEN || "";

export default function () {
  const headers = {
    Authorization: `Bearer ${TOKEN}`,
    Accept: "application/json",
  };

  const snapRes = http.get(`${BASE_URL}/lessons/${SESSION_ID}`, { headers });
  check(snapRes, {
    "snapshot status is 200": (r) => r.status === 200,
    "snapshot success=true": (r) => r.json("success") === true,
  });

  sleep(0.5);
}
