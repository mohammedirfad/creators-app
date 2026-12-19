import { closeDatabase, connectDatabase } from "../config/database.js";

try {
  await connectDatabase();
  console.info("Phone sign-up indexes are ready.");
} catch (error) {
  console.error("Could not update MongoDB indexes for phone sign-up:", error.message);
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
