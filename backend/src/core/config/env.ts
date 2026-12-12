import "dotenv/config";

const rawJwtSecret = (process.env.JWT_SECRET || "").trim();
if (rawJwtSecret.length < 32) {
  throw new Error(
    "[security] Fatal: JWT_SECRET must be set to a strong >=32-char secret (run ./scripts/generate-secrets.sh).",
  );
}

const corsOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export const ENV = {
  isProduction: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT || 4100),
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tarteel",
  mongoDbName: process.env.MONGO_DB_NAME || "tarteel",
  jwtSecret: rawJwtSecret,
  corsOrigins,
  tokenTtlSeconds: 7 * 24 * 60 * 60,
  smtp: {
    host: process.env.SMTP_HOST || process.env.SMTP_SERVER || "",
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || process.env.SMTP_USERNAME || "",
    pass: process.env.SMTP_PASS || process.env.SMTP_PASSWORD || "",
    from:
      process.env.EMAIL_FROM ||
      (process.env.SMTP_SENDER_EMAIL
        ? `${process.env.SMTP_SENDER_NAME || "Tarteel"} <${process.env.SMTP_SENDER_EMAIL}>`
        : "Tarteel <no-reply@tarteel.app>"),
  },
  seedPasswords: {
    admin: (process.env.SEED_ADMIN_PASSWORD || "Admin123!").trim(),
    teacher: (process.env.SEED_TEACHER_PASSWORD || "Teacher123!").trim(),
    student: (process.env.SEED_STUDENT_PASSWORD || "Student123!").trim(),
  },
} as const;

export const ALLOWED_SYNC_COLLECTIONS = new Set<string>([
  "bookmarks",
  "notes",
  "saved_verses",
  "favorites",
  "downloads_meta",
  "circle_requests",
]);
