import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
} from "../../contracts/index.js";
import { ObjectId } from "mongodb";

import { createAppServer, type AppRuntime } from "../../../../app.js";
import type { UserRole } from "../../../auth/user.entity.js";
import { closeDb, getDb } from "../../../../core/database/mongo.client.js";
import { hashPassword } from "../../../../core/security/password.service.js";
import { signToken } from "../../../../core/security/token.service.js";

export interface TestActor {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  token: string;
}

export interface LessonTestEnv {
  runtime: AppRuntime;
  baseUrl: string;
  wsBaseUrl: string;
  teacher: TestActor;
  student1: TestActor;
  student2: TestActor;
  student3: TestActor;
  outsider: TestActor;
  circleId: string;
  cleanup: () => Promise<void>;
}

export async function apiRequest<TData = Record<string, unknown>>(
  baseUrl: string,
  method: string,
  route: string,
  token: string,
  body?: unknown,
): Promise<{
  status: number;
  body: ApiSuccessResponse<TData> | ApiErrorResponse;
}> {
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as
    | ApiSuccessResponse<TData>
    | ApiErrorResponse;
  return { status: res.status, body: json };
}

export async function createLessonTestEnv(tag: string): Promise<LessonTestEnv> {
  const prefix = `${tag}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const db = await getDb();
  const runtime = createAppServer();
  await new Promise<void>((resolve) => {
    runtime.server.listen(0, "127.0.0.1", () => resolve());
  });

  const addr = runtime.server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  const wsBaseUrl = `ws://127.0.0.1:${addr.port}`;
  const userIds: ObjectId[] = [];
  const circleIds: string[] = [];

  const makeUser = async (role: UserRole, suffix: string): Promise<TestActor> => {
    const _id = new ObjectId();
    const email = `${prefix}_${suffix}@tarteel.test`;
    const name = `Test ${suffix}`;
    await db.collection("users").insertOne({
      _id,
      name,
      email,
      passwordHash: hashPassword("TestPass123!"),
      role,
      isActive: true,
      createdAt: Date.now(),
    });
    userIds.push(_id);
    return {
      id: String(_id),
      email,
      name,
      role,
      token: signToken({ _id, email, name, role }),
    };
  };

  const teacher = await makeUser("teacher", "teacher");
  const student1 = await makeUser("student", "student1");
  const student2 = await makeUser("student", "student2");
  const student3 = await makeUser("student", "student3");
  const outsider = await makeUser("student", "outsider");

  const createRes = await fetch(`${baseUrl}/circles`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${teacher.token}`,
    },
    body: JSON.stringify({
      title: `Circle ${prefix}`,
      category: "Quran",
      description: "Test circle",
      meetingPlatform: "Google Meet",
    }),
  });
  assert.equal(createRes.status, 201);
  const created = (await createRes.json()) as { circle: { id: string } };
  const circleId = created.circle.id;
  circleIds.push(circleId);

  for (const s of [student1, student2, student3]) {
    await db.collection("circle_requests").insertOne({
      circleId,
      userId: s.id,
      userName: s.name,
      userEmail: s.email,
      status: "accepted",
      requestedAt: Date.now(),
    });
  }

  return {
    runtime,
    baseUrl,
    wsBaseUrl,
    teacher,
    student1,
    student2,
    student3,
    outsider,
    circleId,
    cleanup: async () => {
      runtime.lessonGateway.shutdown();
      await new Promise<void>((r) => runtime.server.close(() => r()));
      await db
        .collection("lesson_queue_entries")
        .deleteMany({ circleId: { $in: circleIds } });
      await db
        .collection("lesson_sessions")
        .deleteMany({ circleId: { $in: circleIds } });
      await db
        .collection("circle_requests")
        .deleteMany({ circleId: { $in: circleIds } });
      await db.collection("circles").deleteMany({ id: { $in: circleIds } });
      await db.collection("users").deleteMany({ _id: { $in: userIds } });
      await closeDb();
    },
  };
}
