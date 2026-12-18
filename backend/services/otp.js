import crypto from "node:crypto";
import { EmailOtp } from "../models/EmailOtp.js";
import { config } from "../config/env.js";
import { sendEmailCode } from "./email.js";
import { httpError } from "../utils/httpError.js";

function digest(identity, purpose, code) {
  return crypto.createHmac("sha256", config.jwtSecret).update(`${identity}:${purpose}:${code}`).digest("hex");
}

export async function sendOtp(email, purpose) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await EmailOtp.deleteMany({ email, purpose });
  await EmailOtp.create({ email, purpose, codeHash: digest(email, purpose, code), expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
  try {
    return await sendEmailCode({ email, code, purpose });
  } catch (error) {
    await EmailOtp.deleteMany({ email, purpose });
    throw error;
  }
}

export async function verifyOtp(email, purpose, rawCode) {
  const record = await EmailOtp.findOne({ email, purpose });
  if (!record || record.expiresAt < new Date() || record.attempts >= 5) {
    throw httpError(400, "That code is invalid or expired. Request a new code.", "INVALID_OTP");
  }
  record.attempts += 1;
  await record.save();
  const expected = Buffer.from(record.codeHash, "hex");
  const actual = Buffer.from(digest(email, purpose, rawCode), "hex");
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    throw httpError(400, "That code didn't match. Try again.", "INVALID_OTP");
  }
  await record.deleteOne();
}

export async function sendMockPhoneOtp(phone) {
  if (config.isProduction) throw httpError(503, "Phone sign-in is unavailable until SMS delivery is configured.", "PHONE_OTP_UNAVAILABLE");
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await EmailOtp.deleteMany({ phone, purpose: "phone-login" });
  await EmailOtp.create({ phone, purpose: "phone-login", codeHash: digest(phone, "phone-login", code), expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
  return code;
}

export async function verifyMockPhoneOtp(phone, rawCode) {
  const record = await EmailOtp.findOne({ phone, purpose: "phone-login" });
  if (!record || record.expiresAt < new Date() || record.attempts >= 5) {
    throw httpError(400, "That code didn't match. Try again.", "INVALID_OTP");
  }
  record.attempts += 1;
  await record.save();
  const expected = Buffer.from(record.codeHash, "hex");
  const actual = Buffer.from(digest(phone, "phone-login", rawCode), "hex");
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    throw httpError(400, "That code didn't match. Try again.", "INVALID_OTP");
  }
  await record.deleteOne();
}
