import type { Db } from "mongodb";

/**
 * Strict MongoDB JSON Schema ($jsonSchema) definitions for all collections.
 * Applied at startup so MongoDB itself enforces document structure.
 */
export const COLLECTION_SCHEMAS: Record<string, Record<string, unknown>> = {
  users: {
    bsonType: "object",
    required: ["name", "email", "passwordHash", "role", "createdAt"],
    additionalProperties: true,
    properties: {
      name: { bsonType: "string", minLength: 2, maxLength: 80 },
      email: {
        bsonType: "string",
        minLength: 5,
        maxLength: 160,
        pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
      },
      phone: {
        bsonType: "string",
        maxLength: 24,
        pattern: "^(\\+[0-9]{7,15})?$",
      },
      passwordHash: { bsonType: "string", minLength: 32 },
      role: { enum: ["admin", "teacher", "student"] },
      isActive: { bsonType: "bool" },
      createdAt: { bsonType: ["int", "long", "double"] },
    },
  },
  circles: {
    bsonType: "object",
    required: [
      "id",
      "title",
      "category",
      "meetingDays",
      "startHour",
      "startMinute",
      "durationMinutes",
      "maxStudents",
      "isActive",
      "teacherName",
      "createdAt",
    ],
    additionalProperties: true,
    properties: {
      id: { bsonType: "string", minLength: 4, maxLength: 32 },
      title: { bsonType: "string", minLength: 3, maxLength: 120 },
      category: { bsonType: "string", minLength: 2, maxLength: 80 },
      description: { bsonType: "string", maxLength: 1000 },
      meetingDays: {
        bsonType: "array",
        minItems: 1,
        maxItems: 7,
        items: { bsonType: ["int", "double"], minimum: 0, maximum: 6 },
      },
      startHour: { bsonType: ["int", "double"], minimum: 0, maximum: 23 },
      startMinute: { bsonType: ["int", "double"], minimum: 0, maximum: 59 },
      durationMinutes: { bsonType: ["int", "double"], minimum: 15, maximum: 240 },
      maxStudents: { bsonType: ["int", "double"], minimum: 1, maximum: 200 },
      enrolledStudents: { bsonType: ["int", "double"], minimum: 0, maximum: 200 },
      isActive: { bsonType: "bool" },
      teacherName: { bsonType: "string", minLength: 2, maxLength: 80 },
      createdAt: { bsonType: ["int", "long", "double"] },
    },
  },
  circle_requests: {
    bsonType: "object",
    required: ["circleId", "userId", "status", "requestedAt"],
    additionalProperties: true,
    properties: {
      circleId: { bsonType: "string", minLength: 1, maxLength: 64 },
      userId: { bsonType: "string", minLength: 1, maxLength: 64 },
      status: { enum: ["pending", "accepted", "rejected"] },
      rejectionReason: { bsonType: "string", maxLength: 300 },
      requestedAt: { bsonType: ["int", "long", "double"] },
    },
  },
  user_sync: {
    bsonType: "object",
    required: ["userId", "collection", "schemaVersion", "updatedAt"],
    additionalProperties: true,
    properties: {
      userId: { bsonType: "string", minLength: 1, maxLength: 64 },
      collection: {
        enum: [
          "bookmarks",
          "notes",
          "saved_verses",
          "favorites",
          "downloads_meta",
          "circle_requests",
        ],
      },
      schemaVersion: { bsonType: ["int", "double"], minimum: 1 },
      updatedAt: { bsonType: ["int", "long", "double"] },
    },
  },
  app_config: {
    bsonType: "object",
    required: ["key", "minVersion", "latestVersion", "forceUpdate", "updatedAt"],
    additionalProperties: true,
    properties: {
      key: { bsonType: "string" },
      minVersion: { bsonType: "string", pattern: "^\\d+\\.\\d+\\.\\d+$" },
      latestVersion: { bsonType: "string", pattern: "^\\d+\\.\\d+\\.\\d+$" },
      forceUpdate: { bsonType: "bool" },
      updateUrlAndroid: { bsonType: "string", maxLength: 300 },
      updateUrlIos: { bsonType: "string", maxLength: 300 },
      updatedAt: { bsonType: ["int", "long", "double"] },
    },
  },
  questions: {
    bsonType: "object",
    required: [
      "id",
      "text",
      "type",
      "options",
      "correctAnswer",
      "isPublished",
      "correctCount",
      "incorrectCount",
      "createdAt",
      "updatedAt",
    ],
    additionalProperties: true,
    properties: {
      id: { bsonType: "string", minLength: 4, maxLength: 32 },
      text: { bsonType: "string", minLength: 5, maxLength: 500 },
      type: { enum: ["true_false", "multiple_choice", "single_choice"] },
      options: {
        bsonType: "array",
        minItems: 2,
        maxItems: 6,
        items: { bsonType: "string", minLength: 1, maxLength: 200 },
      },
      correctAnswer: { bsonType: "string", minLength: 1, maxLength: 200 },
      explanation: { bsonType: "string", maxLength: 600 },
      category: { bsonType: "string", maxLength: 80 },
      isPublished: { bsonType: "bool" },
      correctCount: { bsonType: ["int", "long", "double"], minimum: 0 },
      incorrectCount: { bsonType: ["int", "long", "double"], minimum: 0 },
      createdAt: { bsonType: ["int", "long", "double"] },
      updatedAt: { bsonType: ["int", "long", "double"] },
    },
  },
  reminders: {
    bsonType: "object",
    required: ["id", "title", "message", "isPublished", "createdAt", "updatedAt"],
    additionalProperties: true,
    properties: {
      id: { bsonType: "string", minLength: 4, maxLength: 32 },
      title: { bsonType: "string", minLength: 2, maxLength: 120 },
      message: { bsonType: "string", minLength: 4, maxLength: 600 },
      category: { bsonType: "string", maxLength: 80 },
      scheduledAt: { bsonType: ["int", "long", "double", "null"] },
      isPublished: { bsonType: "bool" },
      createdAt: { bsonType: ["int", "long", "double"] },
      updatedAt: { bsonType: ["int", "long", "double"] },
    },
  },
};

export async function applyCollectionSchemas(db: Db): Promise<void> {
  const existingNames = new Set(
    (await db.listCollections({}, { nameOnly: true }).toArray()).map(
      (c) => c.name,
    ),
  );

  for (const [name, schema] of Object.entries(COLLECTION_SCHEMAS)) {
    if (!existingNames.has(name)) {
      await db.createCollection(name, {
        validator: { $jsonSchema: schema },
        validationLevel: "strict",
        validationAction: "error",
      });
    } else {
      await db
        .command({
          collMod: name,
          validator: { $jsonSchema: schema },
          validationLevel: "strict",
          validationAction: "error",
        })
        .catch(() => {});
    }
  }
}
