import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, default: undefined, lowercase: true, trim: true },
  pendingEmail: { type: String, default: "", lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },
  firstName: { type: String, default: "", trim: true, maxlength: 60 },
  lastName: { type: String, default: "", trim: true, maxlength: 60 },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 30, index: true },
  phone: { type: String, default: "", trim: true, maxlength: 24 },
  avatarUrl: { type: String, default: "" },
  avatarPublicId: { type: String, default: "" },
}, {
  timestamps: true,
  toJSON: { transform: (_document, result) => { delete result.passwordHash; delete result.__v; return result; } },
});

userSchema.index({ email: 1 }, { name: "email_unique_sparse", unique: true, sparse: true });
userSchema.index({ phone: 1 }, {
  name: "phone_unique_nonempty",
  unique: true,
  partialFilterExpression: { phone: { $type: "string", $gt: "" } },
});

export const User = mongoose.models.User || mongoose.model("User", userSchema);

export function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email || "",
    emailVerified: user.emailVerified,
    phoneVerified: user.phoneVerified,
    profileComplete: Boolean(user.firstName && user.lastName && user.username && user.avatarUrl),
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    phone: user.phone || "",
    avatarUrl: user.avatarUrl,
  };
}
