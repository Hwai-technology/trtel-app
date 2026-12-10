import "dotenv/config";

export const ENV = {
  port: Number(process.env.PORT || 4100),
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tarteel",
  mongoDbName: process.env.MONGO_DB_NAME || "tarteel",
  jwtSecret:
    process.env.JWT_SECRET ||
    "tarteel-dev-secret-change-in-production-32chars!",
  tokenTtlSeconds: 7 * 24 * 60 * 60,
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.EMAIL_FROM || "Tarteel <no-reply@tarteel.app>",
  },
  seedPasswords: {
    admin: process.env.SEED_ADMIN_PASSWORD || "Admin123!",
    teacher: process.env.SEED_TEACHER_PASSWORD || "Teacher123!",
    student: process.env.SEED_STUDENT_PASSWORD || "Student123!",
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
