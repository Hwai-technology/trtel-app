import { ENV } from "./core/config/env.js";
import { createAppServer } from "./app.js";

const { server, lessonGateway } = createAppServer();

server.listen(ENV.port, "0.0.0.0", () => {
  console.log(
    `[tarteel-backend] listening on http://0.0.0.0:${ENV.port} (scoped lesson WS on /ws/lessons)`,
  );
});

const shutdown = () => {
  lessonGateway.shutdown();
  server.close(() => process.exit(0));
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
