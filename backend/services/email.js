import nodemailer from "nodemailer";
import { config } from "../config/env.js";

const mailer = config.smtp.host ? nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.secure,
  connectionTimeout: 12_000,
  greetingTimeout: 12_000,
  socketTimeout: 20_000,
  auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.password } : undefined,
}) : null;

export async function sendEmailCode({ email, code, purpose }) {
  if (!mailer) {
    if (config.isProduction) throw Object.assign(new Error("Email delivery is not configured. Please try again later."), { status: 503, code: "EMAIL_UNAVAILABLE" });
    console.info(`[development email] ${purpose} code for ${email}: ${code}`);
    return { devOtp: code };
  }
  try {
    const result = await mailer.sendMail({
      from: config.smtp.from,
      to: email,
      subject: purpose === "reset" ? "Reset your Creators.app password" : "Your Creators.app verification code",
      text: `Your code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
    });
    if (!result.accepted?.length) {
      throw Object.assign(new Error("SMTP provider did not accept the recipient."), { code: "SMTP_RECIPIENT_REJECTED", status: 503 });
    }
    console.info("SMTP email accepted", { purpose, messageId: result.messageId, accepted: result.accepted.length, rejected: result.rejected.length });
  } catch (error) {
    console.error("SMTP email delivery failed", { code: error.code || "SMTP_ERROR", responseCode: error.responseCode || null });
    if (error.code === "EAUTH") {
      throw Object.assign(new Error("Google rejected the SMTP credentials. Check SMTP_USER and use a valid Google App Password in SMTP_PASSWORD."), { status: 503, code: "SMTP_AUTH_FAILED" });
    }
    throw Object.assign(new Error("The email service could not deliver the code. Check the SMTP settings and try again."), { status: 503, code: error.code || "SMTP_DELIVERY_FAILED" });
  }
  return {};
}
