import mongoose from "mongoose";
import { config } from "./env.js";

export async function connectDatabase() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10_000 });
  console.info(`MongoDB connected (${mongoose.connection.name})`);
}

export async function closeDatabase() {
  await mongoose.disconnect();
}
