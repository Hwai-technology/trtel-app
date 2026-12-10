# Backend Architecture (`tarteel-backend`)

The Tarteel backend follows **Clean Architecture** with strict TypeScript typing so business rules, validation, infrastructure adapters, and HTTP routes stay cleanly decoupled.

## Layer Overview

```mermaid
flowchart TD
  Presentation["Presentation Layer\n(Express Routes & Middlewares)"] --> Domain["Domain Layer\n(Entities & Validators)"]
  Presentation --> Infrastructure["Infrastructure Layer\n(MongoDB, Security, Mail, HTTP Cache)"]
  Infrastructure --> Domain
  Infrastructure --> Config["Config Layer\n(ENV & Constants)"]
  Presentation --> Config
```

## Directory Structure

```text
backend/
├── .editorconfig
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── README.md
├── docs/
│   ├── ARCHITECTURE.md
│   └── API.md
└── src/
    ├── app.ts                          # Express app composition & middleware wiring
    ├── main.ts                         # HTTP server bootstrap
    ├── config/
    │   └── env.ts                      # Typed environment variables & allowlists
    ├── domain/
    │   ├── entities/                   # Core TypeScript domain models
    │   │   ├── user.entity.ts
    │   │   ├── circle.entity.ts
    │   │   └── knowledge.entity.ts
    │   └── validators/                 # Pure input validation & anti-injection sanitizers
    │       ├── sanitize.validator.ts
    │       ├── auth.validator.ts
    │       ├── circle.validator.ts
    │       └── knowledge.validator.ts
    ├── infrastructure/
    │   ├── database/
    │   │   ├── mongo.client.ts         # Singleton MongoClient, indexes & defaults
    │   │   └── schemas.ts              # Strict MongoDB $jsonSchema definitions
    │   ├── security/
    │   │   ├── password.service.ts     # scrypt hashing + timingSafeEqual
    │   │   └── token.service.ts        # HMAC-SHA256 JWT sign & verify
    │   ├── mail/
    │   │   └── email.service.ts        # SMTP mailer with safe dev preview fallback
    │   └── http/
    │       └── upstream-cache.service.ts # Server-side TTL cache for allowlisted APIs
    ├── presentation/
    │   ├── middlewares/
    │   │   ├── auth.middleware.ts      # requireAuth & requireRole RBAC guards
    │   │   ├── rate-limit.middleware.ts # Per-IP sliding-window rate limiter
    │   │   └── security.middleware.ts  # Security headers & recursive body sanitization
    │   └── routes/                     # Modular domain routers
    │       ├── health.routes.ts
    │       ├── app-version.routes.ts
    │       ├── auth.routes.ts
    │       ├── admin-users.routes.ts
    │       ├── circles.routes.ts
    │       ├── circle-requests.routes.ts
    │       ├── sync.routes.ts
    │       ├── questions.routes.ts
    │       ├── reminders.routes.ts
    │       └── proxy.routes.ts
    ├── scripts/
    │   └── seed.ts                     # Seeds only the 3 base user roles
    └── types/
        └── vendor.d.ts                 # Strict ambient declarations for Express/CORS/Nodemailer
```

## Security & Privacy Principles

1. **Defense in Depth**: Inputs are sanitized recursively (`deepSanitize`) to strip `$` MongoDB operators and prototype-pollution keys, validated by domain validators, and enforced again at the database layer via MongoDB `$jsonSchema`.
2. **Backend-Enforced RBAC**: Admin routes are protected by both `requireAuth` and `requireRole("admin")`, never relying on frontend visibility alone.
3. **Zero User Tracking on Knowledge Questions**: `/questions/:id/answer` performs an atomic `$inc` on `correctCount` or `incorrectCount` without storing user IDs, emails, or answer history, and `PATCH /admin/questions/:id` strips counter fields so aggregate stats cannot be tampered with.
4. **SSRF-Safe Upstream Proxy**: `/proxy/*` routes only call hardcoded, allowlisted Islamic API endpoints with timeouts and server-side TTL caching.
