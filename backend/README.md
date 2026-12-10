# Tarteel Backend API

TypeScript + Express + MongoDB backend for **Tarteel (`trtel-app`)**, structured with **Clean Architecture** and strict security/privacy guarantees.

## Features

- **TypeScript Strict Mode** (`tsconfig.json` -> compiles to `dist/`).
- **Clean Architecture**: separated into `config/`, `domain/`, `infrastructure/`, `presentation/`, and `scripts/`.
- **Strict MongoDB `$jsonSchema` Validation**: enforced directly at the database level on startup (`src/infrastructure/database/schemas.ts`).
- **Role-Based Access Control (RBAC)**: `admin`, `teacher`, and `student` roles enforced on the backend.
- **Security Hardening**: `scrypt` password hashing with timing-safe verification, HMAC-SHA256 JWT tokens, recursive anti-NoSQL-injection & prototype-pollution sanitization, IP rate limiting, strict HTTP headers, and SSRF-safe allowlisted upstream proxy.
- **Privacy-Preserving Knowledge Questions**: atomic `$inc` aggregate counters (`correctCount` / `incorrectCount`) only — zero individual answer tracking or user performance history.
- **Minimal Clean Seeding**: `npm run seed` seeds **only** the 3 base user accounts (`admin`, `teacher`, `student`) with zero fake circles or dummy data.

## Quick Start

1. **Start MongoDB** (using root `docker-compose.yml`):
   ```bash
   docker compose up -d
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   ```

3. **Install dependencies & seed the 3 base users**:
   ```bash
   npm install
   npm run seed
   ```

4. **Build & run**:
   ```bash
   npm run start
   ```
   The API listens on `http://0.0.0.0:4100`.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run build` | Compile TypeScript (`src/` -> `dist/`) |
| `npm run start` | Build and start the server (`node dist/main.js`) |
| `npm run seed` | Build and seed the 3 base user roles (`admin`, `teacher`, `student`) |

## Documentation

- [Architecture Guide](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
