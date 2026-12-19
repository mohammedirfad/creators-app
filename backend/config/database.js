import mongoose from "mongoose";
import { config } from "./env.js";
import { User } from "../models/User.js";

async function preparePhoneAuthIndexes() {
  const collections = await mongoose.connection.db.listCollections({ name: User.collection.name }).toArray();
  if (!collections.length) await User.createCollection();

  const indexes = await User.collection.indexes();
  for (const index of indexes) {
    if (index.key?.email) {
      const isCurrentEmailIndex = index.name === "email_unique_sparse" && index.unique && index.sparse;
      if (!isCurrentEmailIndex) await User.collection.dropIndex(index.name);
    }

    if (index.key?.phone) {
      const phoneFilter = index.partialFilterExpression?.phone;
      const isCurrentPhoneIndex = index.name === "phone_unique_nonempty"
        && index.unique
        && phoneFilter?.$type === "string"
        && phoneFilter?.$gt === "";
      if (!isCurrentPhoneIndex) await User.collection.dropIndex(index.name);
    }
  }

  await User.collection.updateMany({ email: { $in: [null, ""] } }, { $unset: { email: "" } });
  await Promise.all(mongoose.modelNames().map((modelName) => mongoose.model(modelName).createIndexes()));
}

export async function connectDatabase() {
  mongoose.set("strictQuery", true);
  mongoose.set("autoIndex", false);
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10_000 });
  await preparePhoneAuthIndexes();
  console.info(`MongoDB connected (${mongoose.connection.name})`);
}

export async function closeDatabase() {
  await mongoose.disconnect();
}
