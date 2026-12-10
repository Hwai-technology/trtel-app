import { MongoClient, type Db } from "mongodb";

import { ENV } from "../../config/env.js";
import { applyCollectionSchemas } from "./schemas.js";

let client: MongoClient | null = null;
let db: Db | null = null;

export async function getDb(): Promise<Db> {
  if (db) return db;
  client = new MongoClient(ENV.mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
  });
  await client.connect();
  db = client.db(ENV.mongoDbName);

  await applyCollectionSchemas(db);

  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("circles").createIndex({ id: 1 }, { unique: true });
  await db
    .collection("user_sync")
    .createIndex({ userId: 1, collection: 1 }, { unique: true });
  await db
    .collection("circle_requests")
    .createIndex({ userId: 1, circleId: 1 }, { unique: true });
  await db.collection("app_config").createIndex({ key: 1 }, { unique: true });
  await db.collection("questions").createIndex({ id: 1 }, { unique: true });
  await db.collection("questions").createIndex({ isPublished: 1, createdAt: -1 });
  await db.collection("reminders").createIndex({ id: 1 }, { unique: true });
  await db.collection("reminders").createIndex({ isPublished: 1, scheduledAt: 1 });

  await db.collection("app_config").updateOne(
    { key: "version" },
    {
      $setOnInsert: {
        key: "version",
        minVersion: "1.0.0",
        latestVersion: "1.0.0",
        forceUpdate: false,
        updateUrlAndroid: "https://play.google.com/store",
        updateUrlIos: "https://apps.apple.com",
        updatedAt: Date.now(),
      },
    },
    { upsert: true },
  );

  return db;
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
