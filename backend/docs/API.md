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
