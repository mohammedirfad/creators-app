import mongoose from "mongoose";

const emailOtpSchema = new mongoose.Schema({
  email: { type: String, default: undefined, lowercase: true, index: true },
  phone: { type: String, default: undefined, index: true },
  purpose: { type: String, enum: ["verify", "login", "reset", "email-change", "phone-login"], required: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true });

export const EmailOtp = mongoose.models.EmailOtp || mongoose.model("EmailOtp", emailOtpSchema);
