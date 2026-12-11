import http from "k6/http";
import { check, group, sleep } from "k6";

/**
 * k6 Full-API Load Test (Public + Private + Live Lessons REST)
 *
 * Run:
 *   k6 run -e BASE_URL=http://127.0.0.1:4100 \
 *          -e TOKEN=<jwt> \
 *          -e CIRCLE_ID=<circleId> \
 *          -e SESSION_ID=<activeSessionId> \
 *          backend/load-tests/k6/full-api-load.k6.js
 */
export const options = {
  stages: [
    { duration: "15s", target: 40 },
    { duration: "30s", target: 120 },
    { duration: "30s", target: 250 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.02"],
    http_req_duration: ["p(95)<300", "p(99)<600"],
  },
};

const BASE_URL = __ENV.BASE_URL || "http://127.0.0.1:4100";
const TOKEN = __ENV.TOKEN || "";
const CIRCLE_ID = __ENV.CIRCLE_ID || "";
const SESSION_ID = __ENV.SESSION_ID || "";

export default function () {
  const authHeaders = TOKEN
    ? { Authorization: `Bearer ${TOKEN}`, Accept: "application/json" }
    : { Accept: "application/json" };

  group("Public Endpoints", () => {
    check(http.get(`${BASE_URL}/health`), { "health 200": (r) => r.status === 200 });
    check(http.get(`${BASE_URL}/app/version`), { "version 200": (r) => r.status === 200 });
    check(http.get(`${BASE_URL}/circles`), { "circles 200": (r) => r.status === 200 });
    check(http.get(`${BASE_URL}/questions`), { "questions 200": (r) => r.status === 200 });
    check(http.get(`${BASE_URL}/reminders`), { "reminders 200": (r) => r.status === 200 });
  });

  if (TOKEN) {
    group("Authenticated Endpoints", () => {
      check(http.get(`${BASE_URL}/auth/me`, { headers: authHeaders }), {
        "auth/me 200": (r) => r.status === 200,
      });
      check(http.get(`${BASE_URL}/circle-requests`, { headers: authHeaders }), {
        "circle-requests 200": (r) => r.status === 200,
      });
      if (CIRCLE_ID) {
        check(
          http.get(`${BASE_URL}/circles/${CIRCLE_ID}/active-lesson`, {
            headers: authHeaders,
          }),
          { "active-lesson 200": (r) => r.status === 200 },
        );
      }
      if (SESSION_ID) {
        check(
          http.get(`${BASE_URL}/lessons/${SESSION_ID}`, { headers: authHeaders }),
          { "lesson snapshot 200": (r) => r.status === 200 },
        );
      }
    });
  }

  sleep(0.5);
}
