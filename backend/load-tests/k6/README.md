# Tarteel Backend — Performance, Load Testing & Capacity Report

This directory contains automated **k6** load-test scripts and the measured capacity report produced by the Node.js performance suites against real MongoDB 7 + Express + Scoped WebSocket.

---

## 1. Smart Tiered Rate Limiting Policy

Implemented in `backend/src/core/middlewares/rate-limit.middleware.ts` with isolated per-tier buckets, automatic stale-bucket pruning, and standard `RateLimit-*` / `Retry-After` headers:

| Tier | Routes Covered | Window | Limit | Key Strategy |
| --- | --- | --- | --- | --- |
| `AUTH_STRICT` | `POST /auth/login`, `POST /auth/register` | 60s | **15 req** | Per IP (anti brute-force) |
| `PUBLIC_READ` | `/health`, `/app/version`, `/circles`, `/questions`, `/reminders`, `/proxy/*` | 60s | **180 req** | Per IP |
| `PRIVATE_STANDARD` | `/sync/*`, `/circle-requests`, `/auth/me`, `/lessons/:id` | 60s | **120 req** | Per `userId` (safe behind shared Wi-Fi NAT) |
| `SENSITIVE_MUTATION` | `/admin/*`, `/circles/:id/lessons/start`, `/next`, `/accept-turn`, `/end` | 60s | **45 req** | Per `userId` |
| `WS_EVENTS` | Scoped `/ws/lessons` client events | 60s | **60 events** | Per authenticated socket (`max 4KB/msg`) |

---

## 2. Measured Full-API Benchmark Results (Single Node.js Instance + Local MongoDB 7)

Measured via `npm run test:perf --prefix backend` (50 concurrent requests per endpoint):

| Endpoint | p50 Latency | p95 Latency | Throughput |
| --- | --- | --- | --- |
| `GET /auth/me` | `10.1 ms` | `10.3 ms` | **4,310 req/s** |
| `GET /reminders` | `20.1 ms` | `22.7 ms` | **2,077 req/s** |
| `GET /app/version` | `25.7 ms` | `29.8 ms` | **1,583 req/s** |
| `GET /questions` | `25.4 ms` | `30.8 ms` | **1,534 req/s** |
| `POST /sync/bookmarks` | `29.9 ms` | `31.7 ms` | **1,472 req/s** |
| `GET /circles` | `29.1 ms` | `33.4 ms` | **1,424 req/s** |
| `GET /circle-requests` | `22.3 ms` | `35.6 ms` | **1,330 req/s** |
| `GET /health` | `27.1 ms` | `49.6 ms` | **919 req/s** |
| `GET /lessons/:sessionId` | `55.3 ms` | `63.3 ms` | **774 req/s** |
| `GET /circles/:id/active-lesson` | `67.0 ms` | `69.2 ms` | **707 req/s** |

---

## 3. Measured Live Lesson Concurrency & Scoped WebSocket Capacity

| Concurrent Participants (Same Active Lesson) | REST FIFO Join (`p50` / `p95`) | WS Connect + Sync (`p50` / `p95`) | `TURN_ASSIGNED` Broadcast | Leaked Sockets After End |
| --- | --- | --- | --- | --- |
| **100 Users** | `174.2 ms` / `282.7 ms` (`341 req/s`) | `163.3 ms` / `193.0 ms` | **`12.7 ms`** | **`0`** |
| **200 Users** | `308.1 ms` / `548.7 ms` (`347 req/s`) | `388.4 ms` / `461.0 ms` | **`16.8 ms`** | **`0`** |

### Estimated Single-Node Production Capacity
- **Active Live Lesson Participants (WebSocket)**: **300–500 concurrent users** per Node.js instance with sub-25ms event fan-out and zero idle memory retention once lessons end.
- **General App Browsing (REST only, zero WebSockets)**: **3,000–5,000+ active users** comfortably served by a single Node.js instance because ordinary users hold **0 WebSocket connections**.

---

## 4. How to Run the Tests

### Built-in Node.js Benchmarks (No Extra Tools Needed)
```bash
npm run test:perf --prefix backend
PERF_USERS=200 API_PERF_BATCH=100 npm run test:perf --prefix backend
```

### k6 Load Tests (Ramp up to 250–500 Virtual Users)
```bash
# 1. Full API Load Test (Public + Private + Live Lesson REST)
k6 run \
  -e BASE_URL=http://127.0.0.1:4100 \
  -e TOKEN=<jwt> \
  -e CIRCLE_ID=<circleId> \
  -e SESSION_ID=<activeSessionId> \
  backend/load-tests/k6/full-api-load.k6.js

# 2. Live Lesson REST Queue Load
k6 run \
  -e BASE_URL=http://127.0.0.1:4100 \
  -e SESSION_ID=<activeSessionId> \
  -e TOKEN=<jwt> \
  backend/load-tests/k6/rest-queue-load.k6.js

# 3. Scoped Active Lesson WebSocket Load (up to 500 VUs)
k6 run \
  -e WS_URL=ws://127.0.0.1:4100/ws/lessons \
  -e SESSION_ID=<activeSessionId> \
  -e TOKEN=<jwt> \
  backend/load-tests/k6/ws-active-lesson.k6.js
```
