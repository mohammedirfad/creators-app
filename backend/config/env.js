import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(currentDir, "../.env") });

const isProduction = process.env.NODE_ENV === "production";
if (isProduction) {
  const required = ["MONGODB_URI", "JWT_SECRET", "SMTP_HOST"];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing required backend environment variables: ${missing.join(", ")}`);
  if ((process.env.JWT_SECRET || "").length < 32) throw new Error("JWT_SECRET must contain at least 32 characters in production.");
}

export const config = {
  env: process.env.NODE_ENV || "development",
  isProduction,
  port: Number(process.env.PORT || 4000),
  webOrigins: (process.env.WEB_ORIGIN || "http://localhost:5173").split(",").map((origin) => origin.trim()),
  mongoUri: process.env.MONGODB_URI ,
  jwtSecret: process.env.JWT_SECRET || "local-development-secret-change-me",
  cookieName: "creator_session",
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    folder: process.env.CLOUDINARY_FOLDER || "creators-app/avatars",
  },
};
