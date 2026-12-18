import mongoose from "mongoose";
import multer from "multer";

export function errorHandler(error, _req, res, _next) {
  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: { code: "IMAGE_TOO_LARGE", message: "This file is too large. Please use a PNG or JPG under 5MB." } });
  }
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: { code: "INVALID_INPUT", message: "Some profile information is invalid. Check the fields and try again." } });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: { code: "ALREADY_EXISTS", message: "That email or username is already in use." } });
  }
  const status = error.status || 500;
  if (status >= 500) console.error("API error:", error);
  return res.status(status).json({ error: { code: error.code || "SERVER_ERROR", message: status >= 500 ? "Something went wrong. Please try again in a moment." : error.message } });
}
