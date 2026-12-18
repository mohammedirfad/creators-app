import { app } from "./app.js";
import { connectDatabase, closeDatabase } from "./config/database.js";
import { config } from "./config/env.js";

let server;
try {
  await connectDatabase();
  server = app.listen(config.port, () => console.info(`Creators API ready at http://localhost:${config.port}`));
} catch (error) {
  console.error("Could not connect to MongoDB. Check backend/.env and MONGODB_URI.", error.message);
  process.exit(1);
}

async function shutdown(signal) {
  console.info(`${signal} received; shutting down API...`);
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}
process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));
