import { Router } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { User, toPublicUser } from "../models/User.js";
import { config } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { sendOtp, verifyOtp } from "../services/otp.js";
import { asyncHandler, clean, httpError, isValidEmail } from "../utils/httpError.js";

export const profileRouter = Router();
profileRouter.use(requireAuth);

profileRouter.patch("/", asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw httpError(404, "Account not found.", "ACCOUNT_NOT_FOUND");
  const firstName = clean(req.body.firstName);
  const lastName = clean(req.body.lastName);
  const phone = clean(req.body.phone).replace(/[^\d+]/g, "");
  const username = clean(req.body.username).toLowerCase();
  if (!firstName || !lastName) throw httpError(400, "Enter your first and last name.", "PROFILE_NAME_REQUIRED");
  const namePattern = /^[\p{L}][\p{L}\p{M} .'-]{0,59}$/u;
  if (!namePattern.test(firstName) || !namePattern.test(lastName)) {
    throw httpError(400, "Use letters, spaces, apostrophes, hyphens, or periods in names.", "INVALID_PROFILE_NAME");
  }
  if (!/^[a-z0-9._]{3,30}$/.test(username)) throw httpError(400, "Username must be 3–30 characters using letters, numbers, dots, or underscores.", "INVALID_USERNAME");
  if (await User.exists({ username, _id: { $ne: user._id } })) throw httpError(409, "That username is already taken. Try another one.", "USERNAME_IN_USE");
  if (phone && !/^\+?\d{10,15}$/.test(phone)) throw httpError(400, "Enter a valid phone number.", "INVALID_PHONE");
  if (phone && await User.exists({ phone, _id: { $ne: user._id } })) throw httpError(409, "That phone number is already linked to another account.", "PHONE_IN_USE");
  user.firstName = firstName;
  user.lastName = lastName;
  if (phone !== user.phone) user.phoneVerified = false;
  user.phone = phone;
  user.username = username;
  await user.save();
  return res.json({ user: toPublicUser(user) });
}));

profileRouter.post("/email/request", asyncHandler(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  if (!isValidEmail(email)) throw httpError(400, "Enter a valid email address.", "INVALID_EMAIL");
  if (await User.exists({ email, _id: { $ne: req.userId } })) throw httpError(409, "An account already uses that email address.", "EMAIL_IN_USE");
  const user = await User.findById(req.userId);
  if (!user) throw httpError(404, "Account not found.", "ACCOUNT_NOT_FOUND");
  if (email === user.email) throw httpError(400, "That is already your account email.", "EMAIL_UNCHANGED");
  user.pendingEmail = email;
  await user.save();
  const delivery = await sendOtp(email, "email-change");
  return res.json({ message: "A verification code has been sent to your new email address.", ...delivery });
}));

profileRouter.post("/email/verify", asyncHandler(async (req, res) => {
  const code = clean(req.body.code);
  const user = await User.findById(req.userId);
  if (!user?.pendingEmail) throw httpError(400, "Request an email change before verifying it.", "NO_PENDING_EMAIL");
  if (!/^\d{6}$/.test(code)) throw httpError(400, "Enter the six-digit code from your new email.", "INVALID_OTP");
  await verifyOtp(user.pendingEmail, "email-change", code);
  if (await User.exists({ email: user.pendingEmail, _id: { $ne: user._id } })) throw httpError(409, "An account already uses that email address.", "EMAIL_IN_USE");
  user.email = user.pendingEmail;
  user.pendingEmail = "";
  user.emailVerified = true;
  await user.save();
  return res.json({ user: toPublicUser(user), message: "Account email updated." });
}));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png"].includes(file.mimetype)) return callback(httpError(400, "This file format is not supported. Please use a PNG or JPG image.", "INVALID_IMAGE_TYPE"));
    return callback(null, true);
  },
});

profileRouter.post("/avatar", upload.single("avatar"), asyncHandler(async (req, res) => {
  if (!req.file) throw httpError(400, "Choose an image to upload.", "IMAGE_REQUIRED");
  const { cloudName, apiKey, apiSecret, folder } = config.cloudinary;
  if (!cloudName || !apiKey || !apiSecret) throw httpError(503, "Profile photo uploads are not configured yet.", "UPLOAD_UNAVAILABLE");
  const user = await User.findById(req.userId);
  if (!user) throw httpError(404, "Account not found.", "ACCOUNT_NOT_FOUND");
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  const uploaded = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder,
      public_id: `user-${user.id}`,
      overwrite: true,
      resource_type: "image",
      transformation: [{ width: 600, height: 600, crop: "fill", gravity: "auto", quality: "auto", fetch_format: "auto" }],
    }, (error, result) => error ? reject(error) : resolve(result));
    stream.end(req.file.buffer);
  });
  user.avatarUrl = uploaded.secure_url;
  user.avatarPublicId = uploaded.public_id;
  await user.save();
  return res.json({ user: toPublicUser(user) });
}));
