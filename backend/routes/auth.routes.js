import { Router } from "express";
import bcrypt from "bcryptjs";
import { User, toPublicUser } from "../models/User.js";
import { asyncHandler, clean, httpError, isValidEmail } from "../utils/httpError.js";
import { clearSessionCookie, requireAuth, setSessionCookie } from "../middleware/auth.js";
import { sendOtp, sendMockPhoneOtp, verifyOtp, verifyMockPhoneOtp } from "../services/otp.js";

export const authRouter = Router();

authRouter.post("/register", asyncHandler(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const password = clean(req.body.password);
  if (!isValidEmail(email)) throw httpError(400, "Enter a valid email address.", "INVALID_EMAIL");
  if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,128}$/.test(password)) {
    throw httpError(400, "Use at least 8 characters with a letter, a number, and a symbol.", "WEAK_PASSWORD");
  }
  if (await User.exists({ email })) throw httpError(409, "An account already exists for this email. Sign in instead.", "EMAIL_IN_USE");
  const base = clean(req.body.username).toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 24)
    || email.split("@")[0].replace(/[^a-z0-9._]/g, "").slice(0, 24) || "creator";
  let username = base;
  for (let suffix = 1; await User.exists({ username }); suffix += 1) username = `${base.slice(0, 25)}${suffix}`;
  const user = await User.create({ email, username, passwordHash: await bcrypt.hash(password, 12) });
  try {
    const delivery = await sendOtp(email, "verify");
    res.status(201).json({ message: "Check your email for a verification code.", ...delivery });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }
}));

authRouter.post("/login", asyncHandler(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !user.passwordHash || !(await bcrypt.compare(clean(req.body.password), user.passwordHash))) {
    throw httpError(401, "Incorrect password. Try again or reset it.", "INVALID_CREDENTIALS");
  }
  if (!user.emailVerified) {
    const delivery = await sendOtp(email, "verify");
    return res.status(403).json({ error: { code: "EMAIL_NOT_VERIFIED", message: "Verify your email to finish signing in." }, ...delivery });
  }
  setSessionCookie(res, user);
  return res.json({ user: toPublicUser(user) });
}));

authRouter.post("/phone-otp", asyncHandler(async (req, res) => {
  const phone = clean(req.body.phone).replace(/[^\d+]/g, "");
  if (!/^\+?\d{10,15}$/.test(phone)) throw httpError(400, "Enter a valid phone number.", "INVALID_PHONE");
  const mockOtp = await sendMockPhoneOtp(phone);
  return res.json({ message: "Mock OTP generated. Verify this number to sign in or create your creator account.", mockMode: true, mockOtp });
}));

authRouter.post("/phone-otp/verify", asyncHandler(async (req, res) => {
  const phone = clean(req.body.phone).replace(/[^\d+]/g, "");
  const code = clean(req.body.code);
  if (!/^\+?\d{10,15}$/.test(phone)) throw httpError(400, "Enter a valid phone number.", "INVALID_PHONE");
  if (!/^\d{6}$/.test(code)) throw httpError(400, "Enter the six-digit code.", "INVALID_OTP");
  await verifyMockPhoneOtp(phone, code);
  let user = await User.findOne({ phone });
  if (!user) {
    const base = `creator${phone.replace(/\D/g, "").slice(-8)}`;
    for (let suffix = 0; suffix < 100; suffix += 1) {
      const username = suffix === 0 ? base : `${base.slice(0, 30 - String(suffix).length)}${suffix}`;
      try {
        user = await User.create({ phone, phoneVerified: true, username });
        break;
      } catch (error) {
        if (error.code !== 11000) throw error;
        user = await User.findOne({ phone });
        if (user) break;
        const duplicateFields = Object.keys(error.keyPattern || error.keyValue || {});
        if (duplicateFields.includes("username")) continue;
        throw error;
      }
    }
    if (!user) throw httpError(500, "Could not create an account for this phone number. Try again.", "PHONE_ACCOUNT_CREATE_FAILED");
  } else if (!user.phoneVerified) {
    user.phoneVerified = true;
    await user.save();
  }
  setSessionCookie(res, user);
  return res.json({ user: toPublicUser(user) });
}));

authRouter.post("/login-otp", asyncHandler(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  if (!isValidEmail(email)) throw httpError(400, "Enter a valid email address.", "INVALID_EMAIL");
  if (await User.exists({ email, emailVerified: true })) await sendOtp(email, "login");
  return res.json({ message: "If an account exists, a sign-in code has been sent to that email." });
}));

authRouter.post("/otp/verify", asyncHandler(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const code = clean(req.body.code);
  const purpose = ["verify", "login"].includes(req.body.purpose) ? req.body.purpose : "verify";
  if (!/^\d{6}$/.test(code)) throw httpError(400, "Enter the six-digit code from your email.", "INVALID_OTP");
  await verifyOtp(email, purpose, code);
  const user = await User.findOne({ email });
  if (!user) throw httpError(400, "This account could not be found. Start again.", "ACCOUNT_NOT_FOUND");
  user.emailVerified = true;
  await user.save();
  setSessionCookie(res, user);
  return res.json({ user: toPublicUser(user) });
}));

authRouter.post("/otp/resend", asyncHandler(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const purpose = req.body.purpose === "login" ? "login" : "verify";
  const accountFilter = purpose === "verify" ? { emailVerified: false } : { emailVerified: true };
  if (await User.exists({ email, ...accountFilter })) {
    const delivery = await sendOtp(email, purpose);
    return res.json({ message: "A new code has been sent.", ...delivery });
  }
  return res.json({ message: "If the account is eligible, a new code has been sent." });
}));

authRouter.post("/forgot-password", asyncHandler(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const user = await User.findOne({ email, emailVerified: true });
  const delivery = user ? await sendOtp(email, "reset") : {};
  return res.json({ message: "If an account exists for this email, a reset code has been sent.", ...delivery });
}));

authRouter.post("/reset-password", asyncHandler(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const code = clean(req.body.code);
  const password = clean(req.body.password);
  if (!/^\d{6}$/.test(code)) throw httpError(400, "Enter the six-digit code from your email.", "INVALID_OTP");
  if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,128}$/.test(password)) {
    throw httpError(400, "Use at least 8 characters with a letter, a number, and a symbol.", "WEAK_PASSWORD");
  }
  await verifyOtp(email, "reset", code);
  const user = await User.findOne({ email, emailVerified: true }).select("+passwordHash");
  if (!user) throw httpError(400, "This reset request is no longer valid. Request a new code.", "RESET_EXPIRED");
  user.passwordHash = await bcrypt.hash(password, 12);
  await user.save();
  return res.json({ message: "Password updated. You can now sign in." });
}));

authRouter.get("/me", requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw httpError(401, "Your account is no longer available.", "ACCOUNT_NOT_FOUND");
  return res.json({ user: toPublicUser(user) });
}));

authRouter.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  return res.json({ message: "Signed out." });
});
