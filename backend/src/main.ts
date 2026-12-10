import { ENV } from "./config/env.js";
import { createApp } from "./app.js";

const app = createApp();

app.listen(ENV.port, "0.0.0.0", () => {
  console.log(`[tarteel-backend] listening on http://0.0.0.0:${ENV.port}`);
});
