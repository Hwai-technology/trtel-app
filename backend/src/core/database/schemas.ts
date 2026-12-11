import type { Db } from "mongodb";

import { CORE_COLLECTION_SCHEMAS } from "./schemas/core-collections.schema.js";
import { KNOWLEDGE_COLLECTION_SCHEMAS } from "./schemas/knowledge-collections.schema.js";
import { LIVE_LESSONS_COLLECTION_SCHEMAS } from "./schemas/live-lessons-collections.schema.js";

export const COLLECTION_SCHEMAS: Record<string, Record<string, unknown>> = {
  ...CORE_COLLECTION_SCHEMAS,
  ...KNOWLEDGE_COLLECTION_SCHEMAS,
  ...LIVE_LESSONS_COLLECTION_SCHEMAS,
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
