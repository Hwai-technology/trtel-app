import { ObjectId, type Db } from "mongodb";

import { ENV } from "../core/config/env.js";
import { closeDb, getDb } from "../core/database/mongo.client.js";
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

async function seedUsers(
  db: Db,
): Promise<
  Record<SeedUserInput["key"], { id: string; name: string; email: string }>
> {
  const col = db.collection<UserEntity>("users");
  const result = {} as Record<
    SeedUserInput["key"],
    { id: string; name: string; email: string }
  >;

  for (const u of SEED_USERS) {
    if (!u.password || u.password.length < 8) {
      throw new Error(
        `[seed] Missing or weak password for ${u.email}. Set SEED_ADMIN_PASSWORD, SEED_TEACHER_PASSWORD, and SEED_STUDENT_PASSWORD (>=8 chars) in .env.`,
      );
    }
    const email = u.email.toLowerCase();
    const fixedId = new ObjectId(u.id);
    await col.insertOne({
      _id: fixedId,
      name: u.name,
      email,
      passwordHash: hashPassword(u.password),
      role: u.role,
      isActive: true,
      createdAt: Date.now(),
    });
    result[u.key] = {
      id: String(fixedId),
      name: u.name,
      email,
    };
    console.log(`[seed] User created: ${email} (${u.role})`);
  }

  return result;
}

async function runSeed(): Promise<void> {
  if (ENV.isProduction && process.env.ALLOW_DESTRUCTIVE_SEED !== "true") {
    throw new Error(
      "[seed] Refusing to drop database in production without ALLOW_DESTRUCTIVE_SEED=true.",
    );
  }

  // 1. Drop old database completely, then reconnect so schemas & indexes are re-created cleanly
  const initialDb = await getDb();
  await initialDb.dropDatabase();
  console.log(`[seed] Dropped old database: ${ENV.mongoDbName}`);
  await closeDb();

  const db = await getDb();
  const now = Date.now();

  // 2. Seed fresh users
  const users = await seedUsers(db);

  // 3. Seed diverse circles owned by teacher
  const circles = buildSeedCircles(
    users.teacher.id,
    users.teacher.name,
    users.teacher.email,
    now,
  );
  await db.collection<CircleEntity>("circles").insertMany(circles);
  console.log(`[seed] Circles created: ${circles.length}`);

  // 4. Seed circle enrollments (3 accepted in cir-hifz-01 + 1 pending in cir-tajweed-02)
  const seedRequests: CircleRequestEntity[] = [
    {
      circleId: "cir-hifz-01",
      userId: users.student1.id,
      userName: users.student1.name,
      userEmail: users.student1.email,
      status: "accepted",
      requestedAt: now - 7200_000,
    },
    {
      circleId: "cir-hifz-01",
      userId: users.student2.id,
      userName: users.student2.name,
      userEmail: users.student2.email,
      status: "accepted",
      requestedAt: now - 3600_000,
    },
    {
      circleId: "cir-hifz-01",
      userId: users.student3.id,
      userName: users.student3.name,
      userEmail: users.student3.email,
      status: "accepted",
      requestedAt: now - 1800_000,
    },
    {
      circleId: "cir-tajweed-02",
      userId: users.student1.id,
      userName: users.student1.name,
      userEmail: users.student1.email,
      status: "pending",
      requestedAt: now - 900_000,
    },
  ];
  await db.collection<CircleRequestEntity>("circle_requests").insertMany(seedRequests);
  console.log(`[seed] Circle requests created: ${seedRequests.length}`);

  // 5. Seed daily questions (today's date, all 3 types + 1 admin draft)
  const questions = buildSeedQuestions(now);
  await db.collection<QuestionEntity>("questions").insertMany(questions);
  console.log(`[seed] Questions created: ${questions.length}`);

  // 6. Seed reminders (today's published reminders + 1 admin draft)
  const reminders = buildSeedReminders(now);
  await db.collection<ReminderEntity>("reminders").insertMany(reminders);
  console.log(`[seed] Reminders created: ${reminders.length}`);

  await closeDb();
}

runSeed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
