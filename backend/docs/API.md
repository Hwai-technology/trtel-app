# Tarteel Backend API Reference

Base URL (local development): `http://localhost:4100`

All protected endpoints require an `Authorization: Bearer <token>` header.

---

## Health & App Version

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Verifies API & MongoDB connectivity |
| `GET` | `/app/version` | Public | Returns `minVersion`, `latestVersion`, `forceUpdate`, and store URLs |
| `PATCH` | `/admin/app-version` | Admin | Updates version policy and force-update flag |

## Authentication

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Registers a `student` or `teacher` account and returns JWT |
| `POST` | `/auth/login` | Public | Authenticates an active user and returns JWT |
| `GET` | `/auth/me` | Authenticated | Returns the authenticated user profile |

## Admin User Management

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/users?role=student\|teacher` | Admin | Lists users (excluding `passwordHash`) |
| `PATCH` | `/admin/users/:id` | Admin | Activates or suspends a non-admin user (`{ isActive: boolean }`) |

## Quran Circles & Join Requests

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/circles` | Public | Lists all circles |
| `POST` | `/circles` | Admin / Teacher | Creates a new Quran circle |
| `PATCH` | `/circles/:id` | Admin | Updates circle title or active state |
| `GET` | `/circle-requests` | Authenticated | Returns all requests (Admin) or current user's requests |
| `POST` | `/circle-requests` | Authenticated | Submits a join request (`{ circleId }`) |
| `DELETE` | `/circle-requests/:circleId` | Authenticated | Cancels the current user's join request |
| `PATCH` | `/circle-requests/:circleId` | Admin | Approves or rejects a join request (`pending \| accepted \| rejected`) |

## User Data Sync

Allowed collections: `bookmarks`, `notes`, `saved_verses`, `favorites`, `downloads_meta`, `circle_requests`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/sync/:collection` | Authenticated | Upserts sanitized user sync payload |
| `GET` | `/sync/:collection` | Authenticated | Retrieves user's latest synced payload |

## Interactive Questions (Privacy-Preserving)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/questions` | Public | Lists published questions (`correctAnswer` stripped) |
| `POST` | `/questions/:id/answer` | Public | Evaluates answer and atomically increments `correctCount` or `incorrectCount` (no user data stored) |
| `GET` | `/admin/questions` | Admin | Lists all questions including drafts & aggregate counts |
| `POST` | `/admin/questions` | Admin | Creates a `true_false`, `multiple_choice`, or `single_choice` question |
| `PATCH` | `/admin/questions/:id` | Admin | Edits or publishes/unpublishes a question |
| `DELETE` | `/admin/questions/:id` | Admin | Deletes a question |

## Admin Reminders

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/reminders` | Public | Lists published reminders whose `scheduledAt` has passed |
| `GET` | `/admin/reminders` | Admin | Lists all reminders (drafts, scheduled, published) |
| `POST` | `/admin/reminders` | Admin | Creates a new reminder |
| `PATCH` | `/admin/reminders/:id` | Admin | Edits or publishes/unpublishes a reminder |
| `DELETE` | `/admin/reminders/:id` | Admin | Deletes a reminder |

## Allowlisted Upstream Proxy

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/proxy/quran/page/:page` | Public | Proxies & caches AlQuran.cloud Mushaf page (`1..604`, 24h TTL) |
| `GET` | `/proxy/reciters` | Public | Proxies & caches MP3Quran Arabic reciters (12h TTL) |
| `GET` | `/proxy/adhkar` | Public | Proxies & caches Hisn al-Muslim Adhkar JSON (24h TTL) |

## Live Lessons & Smart Turn Queue (Event-Driven)

> **Architectural Rule**: REST is used for authoritative state transitions and normal browsing; Push Notifications alert offline students; WebSocket (`/ws/lessons`) is **exclusively** used while inside an active lesson session.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/notifications/push-token` | Authenticated | Registers the user's Expo Push Token for offline lesson/turn alerts |
| `GET` | `/circles/:circleId/active-lesson` | Teacher / Enrolled | Lightweight REST check for an active/paused lesson (no WebSocket) |
| `POST` | `/circles/:circleId/lessons/start` | Teacher / Admin | Starts a live lesson, auto-generates Google Meet link, initializes FIFO queue, notifies offline students |
| `GET` | `/lessons/:sessionId` | Teacher / Enrolled | Returns authoritative lesson snapshot & ordered queue |
| `POST` | `/lessons/:sessionId/join` | Enrolled Student | Idempotently joins the FIFO waiting queue |
| `POST` | `/lessons/:sessionId/leave` | Enrolled Student | Leaves the queue (clears active turn if held) |
| `POST` | `/lessons/:sessionId/pause` | Teacher / Admin | Pauses an active lesson |
| `POST` | `/lessons/:sessionId/resume` | Teacher / Admin | Resumes a paused lesson |
| `POST` | `/lessons/:sessionId/next` | Teacher / Admin | Atomically assigns the next FIFO waiting student (guarded against concurrent requests) |
| `POST` | `/lessons/:sessionId/select/:studentId` | Teacher / Admin | Assigns a specific waiting student |
| `POST` | `/lessons/:sessionId/renotify` | Teacher / Admin | Re-notifies the currently notified student and resets acceptance timer |
| `POST` | `/lessons/:sessionId/skip` | Teacher / Admin | Skips the current or specified student |
| `POST` | `/lessons/:sessionId/end` | Teacher / Admin | Completes the lesson and terminates all room WebSocket connections |
| `POST` | `/lessons/:sessionId/accept-turn` | Assigned Student | Accepts assigned turn and enters reading mode |
| `POST` | `/lessons/:sessionId/finish-turn` | Assigned Student / Teacher | Marks active reading turn as `FINISHED` |

### Scoped Lesson WebSocket Channel

- **Endpoint**: `ws://localhost:4100/ws/lessons?sessionId=<sessionId>&token=<jwt>`
- **Channel Namespace**: `lesson:{LessonSessionId}`
- **Server → Client Events**: `SESSION_STATE_SYNC`, `LESSON_STARTED`, `LESSON_PAUSED`, `LESSON_RESUMED`, `QUEUE_UPDATED`, `TURN_ASSIGNED`, `TURN_NOTIFICATION`, `TURN_ACCEPTED`, `TURN_STARTED`, `TURN_FINISHED`, `TURN_SKIPPED`, `LESSON_COMPLETED`, `ERROR` (each with `eventId` and monotonic `seq`).
- **Client → Server Events**: `REQUEST_SESSION_STATE`, `JOIN_LESSON`, `LEAVE_LESSON`, `ACCEPT_TURN`, `FINISH_TURN`.
