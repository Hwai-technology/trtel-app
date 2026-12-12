import { ENV } from "../core/config/env.js";
import { getDb } from "../core/database/mongo.client.js";
import { hashPassword } from "../core/security/password.service.js";
import type { UserEntity } from "../features/auth/user.entity.js";
import type {
  CircleEntity,
  CircleRequestEntity,
} from "../features/circles/circle.entity.js";
import type {
  QuestionEntity,
  ReminderEntity,
} from "../features/knowledge/knowledge.entity.js";
import {
  buildSeedCircles,
  SEED_USERS,
  type SeedUserInput,
} from "./seed-circles.data.js";
import {
  buildSeedQuestions,
  buildSeedReminders,
} from "./seed-knowledge.data.js";

/**
 * Safe, idempotent bootstrap seeder for fresh/empty databases (never drops data).
 * Runs automatically on startup when `AUTO_SEED_ON_EMPTY=true` and `users` collection is empty.
 */
export async function ensureInitialSeedIfEmpty(): Promise<void> {
  if (process.env.AUTO_SEED_ON_EMPTY !== "true") {
    return;
  }

  const db = await getDb();
  const usersCol = db.collection<UserEntity>("users");
  const existingUserCount = await usersCol.countDocuments();

  if (existingUserCount > 0) {
    console.log(
      `[seed:init] Database already contains ${existingUserCount} user(s) — skipping auto-seed.`,
    );
    return;
  }

  for (const u of SEED_USERS) {
    if (!u.password || u.password.length < 12) {
      console.warn(
        `[seed:init] Skipping auto-seed: missing or weak password for ${u.email} (set SEED_ADMIN_PASSWORD, SEED_TEACHER_PASSWORD, SEED_STUDENT_PASSWORD >= 12 chars).`,
      );
      return;
    }
  }

  console.log("[seed:init] Empty database detected — seeding initial Tarteel data...");
  const now = Date.now();
  const created = {} as Record<
    SeedUserInput["key"],
    { id: string; name: string; email: string }
  >;

  for (const u of SEED_USERS) {
    const email = u.email.toLowerCase();
    const inserted = await usersCol.insertOne({
      name: u.name,
      email,
      passwordHash: hashPassword(u.password),
      role: u.role,
      isActive: true,
      createdAt: now,
    });
    created[u.key] = {
      id: String(inserted.insertedId),
      name: u.name,
      email,
    };
    console.log(`[seed:init] User created: ${email} (${u.role})`);
  }

  const circlesCol = db.collection<CircleEntity>("circles");
  if ((await circlesCol.countDocuments()) === 0) {
    const circles = buildSeedCircles(created.teacher.id, created.teacher.name, now);
    await circlesCol.insertMany(circles);
    console.log(`[seed:init] Circles created: ${circles.length}`);
  }

  const reqCol = db.collection<CircleRequestEntity>("circle_requests");
  if ((await reqCol.countDocuments()) === 0) {
    const seedRequests: CircleRequestEntity[] = [
      {
        circleId: "cir-hifz-01",
        userId: created.student1.id,
        userName: created.student1.name,
        userEmail: created.student1.email,
        status: "accepted",
        requestedAt: now - 7200_000,
      },
      {
        circleId: "cir-hifz-01",
        userId: created.student2.id,
        userName: created.student2.name,
        userEmail: created.student2.email,
        status: "accepted",
        requestedAt: now - 3600_000,
      },
      {
        circleId: "cir-hifz-01",
        userId: created.student3.id,
        userName: created.student3.name,
        userEmail: created.student3.email,
        status: "accepted",
        requestedAt: now - 1800_000,
      },
      {
        circleId: "cir-tajweed-02",
        userId: created.student1.id,
        userName: created.student1.name,
        userEmail: created.student1.email,
        status: "pending",
        requestedAt: now - 900_000,
      },
    ];
    await reqCol.insertMany(seedRequests);
    console.log(`[seed:init] Circle requests created: ${seedRequests.length}`);
  }

  const questionsCol = db.collection<QuestionEntity>("questions");
  if ((await questionsCol.countDocuments()) === 0) {
    const questions = buildSeedQuestions(now);
    await questionsCol.insertMany(questions);
    console.log(`[seed:init] Questions created: ${questions.length}`);
  }

  const remindersCol = db.collection<ReminderEntity>("reminders");
  if ((await remindersCol.countDocuments()) === 0) {
    const reminders = buildSeedReminders(now);
    await remindersCol.insertMany(reminders);
    console.log(`[seed:init] Reminders created: ${reminders.length}`);
  }

  console.log(
    `[seed:init] Auto-seed complete for database "${ENV.mongoDbName}".`,
  );
}
