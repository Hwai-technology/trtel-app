import { ENV } from "../config/env.js";
import type { UserEntity, UserRole } from "../domain/entities/user.entity.js";
import { closeDb, getDb } from "../infrastructure/database/mongo.client.js";
import { hashPassword } from "../infrastructure/security/password.service.js";

interface SeedUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

/**
 * Seeds ONLY the 3 required user roles (admin, teacher, student).
 * Never seeds fake circles, fake requests, or dummy content.
 */
const SEED_USERS: SeedUser[] = [
  {
    name: "مدير النظام",
    email: "admin@tarteel.app",
    password: ENV.seedPasswords.admin,
    role: "admin",
  },
  {
    name: "معلم الحلقة",
    email: "teacher@tarteel.app",
    password: ENV.seedPasswords.teacher,
    role: "teacher",
  },
  {
    name: "طالب ترتيل",
    email: "student@tarteel.app",
    password: ENV.seedPasswords.student,
    role: "student",
  },
];

async function runSeed(): Promise<void> {
  const db = await getDb();
  const users = db.collection<UserEntity>("users");

  for (const u of SEED_USERS) {
    const email = u.email.toLowerCase();
    const existing = await users.findOne({ email });
    if (existing) {
      console.log(`[seed] Exists: ${email} (${existing.role})`);
      continue;
    }
    await users.insertOne({
      name: u.name,
      email,
      passwordHash: hashPassword(u.password),
      role: u.role,
      isActive: true,
      createdAt: Date.now(),
    });
    console.log(`[seed] Created: ${email} (${u.role})`);
  }

  await closeDb();
}

runSeed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
