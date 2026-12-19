import nodemailer from "nodemailer";
import { config } from "../config/env.js";

const mailer = config.emailProvider === "smtp" && config.smtp.host ? nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.secure,
  connectionTimeout: 12_000,
  greetingTimeout: 12_000,
  socketTimeout: 20_000,
  auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.password } : undefined,
}) : null;

function mailError(message, code) {
  return Object.assign(new Error(message), { status: 503, code, expose: true });
}

function messageContent(purpose, code) {
  const subject = purpose === "reset" ? "Reset your Creators.app password" : "Your Creators.app verification code";
  const text = `Your code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`;
  return { subject, text };
}

async function sendWithResend({ email, code, purpose }) {
  if (!config.resendApiKey || !config.mailFrom) {
    throw mailError("Email delivery is not configured. Add a Resend API key and sender address to the server environment.", "EMAIL_UNAVAILABLE");
  }

  const { subject, text } = messageContent(purpose, code);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: config.mailFrom, to: [email], subject, text }),
      signal: AbortSignal.timeout(15_000),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Resend rejected email", { status: response.status, name: result.name || null });
      throw mailError("The email provider rejected the message. Check the API key, sender address, and verified domain.", "EMAIL_PROVIDER_REJECTED");
    }
    console.info("Email accepted", { provider: "resend", purpose, id: result.id || null });
    return {};
  } catch (error) {
    if (error.expose) throw error;
    console.error("Resend email request failed", { code: error.code || "EMAIL_API_ERROR" });
    throw mailError("The email service timed out. Please try again in a moment.", "EMAIL_DELIVERY_TIMEOUT");
  }
}

export async function sendEmailCode({ email, code, purpose }) {
  if (config.emailProvider === "resend") return sendWithResend({ email, code, purpose });
  if (!mailer) {
    if (config.isProduction) throw Object.assign(new Error("Email delivery is not configured. Please try again later."), { status: 503, code: "EMAIL_UNAVAILABLE" });
    console.info(`[development email] ${purpose} code for ${email}: ${code}`);
    return { devOtp: code };
  }
  try {
    const { subject, text } = messageContent(purpose, code);
    const result = await mailer.sendMail({
      from: config.smtp.from,
      to: email,
      subject,
      text,
    });
    if (!result.accepted?.length) {
      throw Object.assign(new Error("SMTP provider did not accept the recipient."), { code: "SMTP_RECIPIENT_REJECTED", status: 503 });
    }
    console.info("SMTP email accepted", { purpose, messageId: result.messageId, accepted: result.accepted.length, rejected: result.rejected.length });
  } catch (error) {
    const timeout = ["ETIMEDOUT", "ESOCKET", "ECONNECTION"].includes(error.code);
    console.error("SMTP email delivery failed", {
      code: error.code || "SMTP_ERROR",
      responseCode: error.responseCode || null,
      hint: timeout ? "Render Free blocks outbound SMTP on ports 465 and 587. Configure Resend over HTTPS or use paid Render compute." : undefined,
    });
    if (error.code === "EAUTH") {
      throw mailError("The email server rejected its credentials. Check the SMTP username and app password.", "SMTP_AUTH_FAILED");
    }
    if (timeout) {
      throw mailError("Email delivery timed out. On Render Free, use Resend over HTTPS or upgrade to a paid Render service for SMTP.", "SMTP_DELIVERY_TIMEOUT");
    }
    throw mailError("The email service could not deliver the code. Check the SMTP settings and try again.", error.code || "SMTP_DELIVERY_FAILED");
  }
  return {};
}
