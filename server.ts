/**
 * Command-line entry point: `npm start` / `npm run dev`.
 * The desktop app (electron/main.ts) starts the same server in-process.
 */
import { startServer } from "./src/server/start";

startServer({
  port: parseInt(process.env.PORT || "3000", 10),
  dev: process.env.NODE_ENV !== "production",
  allowRemoteHost: process.env.ALLOW_REMOTE_HOST === "1",
  dataDir: process.env.DATA_DIR,
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
