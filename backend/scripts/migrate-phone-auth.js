import mongoose from "mongoose";
import { config } from "../config/env.js";
import { User } from "../models/User.js";

try {
  mongoose.set("autoIndex", false);
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10_000 });

  const indexes = await User.collection.indexes();
  for (const index of indexes) {
    if (index.key?.email && !(index.unique && index.sparse)) {
      await User.collection.dropIndex(index.name);
    }
    const phoneFilter = index.partialFilterExpression?.phone;
    const hasExpectedPhoneIndex = index.unique && phoneFilter?.$type === "string" && phoneFilter?.$gt === "";
    if (index.key?.phone && !hasExpectedPhoneIndex) {
      await User.collection.dropIndex(index.name);
    }
  }

  await User.createIndexes();
  console.info("Phone sign-up indexes are ready.");
} catch (error) {
  console.error("Could not update MongoDB indexes for phone sign-up:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
