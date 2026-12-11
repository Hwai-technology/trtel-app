import { LESSON_LIMITS } from "../../contracts/index.js";
import { ObjectId } from "mongodb";

import { getDb } from "../../../../core/database/mongo.client.js";
import type {
  LessonNotificationMessage,
  LessonNotificationProvider,
} from "../../domain/interfaces/lesson-contracts.interface.js";

interface UserPushProjection {
  _id: ObjectId;
  pushTokens?: string[];
}

const EXPO_PUSH_ENDPOINT = "https://exp.host/--/api/v2/push/send";

export class ExpoPushNotificationProvider implements LessonNotificationProvider {
  async registerToken(userId: string, token: string): Promise<void> {
    const cleaned = token.trim().slice(0, LESSON_LIMITS.MAX_PUSH_TOKEN_LENGTH);
    if (!cleaned || !ObjectId.isValid(userId)) return;
    const db = await getDb();
    await db
      .collection("users")
      .updateOne(
        { _id: new ObjectId(userId) },
        { $addToSet: { pushTokens: cleaned } },
      );
  }

  async notifyOfflineUsers(
    userIds: string[],
    connectedUserIds: ReadonlySet<string>,
    message: LessonNotificationMessage,
  ): Promise<{ sent: number; skippedConnected: number }> {
    const uniqueTargets = Array.from(new Set(userIds));
    const offlineIds = uniqueTargets.filter((id) => !connectedUserIds.has(id));
    const skippedConnected = uniqueTargets.length - offlineIds.length;
    if (offlineIds.length === 0) return { sent: 0, skippedConnected };

    const validIds = offlineIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));
    if (validIds.length === 0) return { sent: 0, skippedConnected };

    const db = await getDb();
    const users = await db
      .collection<UserPushProjection>("users")
      .find(
        { _id: { $in: validIds }, pushTokens: { $exists: true, $ne: [] } },
        { projection: { pushTokens: 1 } },
      )
      .toArray();

    const tokens = Array.from(
      new Set(
        users
          .flatMap((u) => (Array.isArray(u.pushTokens) ? u.pushTokens : []))
          .filter(
            (t) =>
              typeof t === "string" &&
              (t.startsWith("ExponentPushToken[") ||
                t.startsWith("ExpoPushToken[")),
          ),
      ),
    );
    if (tokens.length === 0) return { sent: 0, skippedConnected };

    const payloads = tokens.map((to) => ({
      to,
      sound: "default",
      title: message.title,
      body: message.body,
      data: message.data ?? {},
    }));

    try {
      const controller = new AbortController();
      const timer = setTimeout(
        () => controller.abort(),
        LESSON_LIMITS.PUSH_REQUEST_TIMEOUT_MS,
      );
      await fetch(EXPO_PUSH_ENDPOINT, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payloads),
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));
      return { sent: payloads.length, skippedConnected };
    } catch {
      return { sent: 0, skippedConnected };
    }
  }
}
