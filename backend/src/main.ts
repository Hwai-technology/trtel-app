import { ENV } from "./core/config/env.js";
import { createAppServer } from "./app.js";
import { ensureInitialSeedIfEmpty } from "./scripts/ensure-seed.js";

const { server, lessonGateway } = createAppServer();

async function bootstrap(): Promise<void> {
  await ensureInitialSeedIfEmpty();
  server.listen(ENV.port, "0.0.0.0", () => {
    console.log(
      `[tarteel-backend] listening on http://0.0.0.0:${ENV.port} (scoped lesson WS on /ws/lessons)`,
    );
  });
}

bootstrap().catch((err) => {
  console.error("[tarteel-backend] Fatal startup error:", err);
  process.exit(1);
});

const shutdown = () => {
  lessonGateway.shutdown();
  server.close(() => process.exit(0));
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
