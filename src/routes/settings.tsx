import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BadgeCheck, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ProfileStep } from "@/components/auth/ProfileStep";
import { Shell } from "@/components/dashboard/Shell";
import { apiRequest, useAuth, type AuthUser } from "@/lib/auth";
import { showToast } from "@/lib/demo-store";
import { PrimaryButton, FieldError, OtpInput, inputClass } from "@/components/auth/parts";

export const Route = createFileRoute("/settings")({ component: Settings });

function Settings() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [newEmail, setNewEmail] = useState("");
  const [code, setCode] = useState("");
  const [emailStep, setEmailStep] = useState<"request" | "verify">("request");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const updateEmail = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      if (emailStep === "request") {
        await apiRequest("/profile/email/request", { method: "POST", body: JSON.stringify({ email: newEmail }) });
        setEmailStep("verify");
      } else {
        const result = await apiRequest<{ user: AuthUser }>("/profile/email/verify", { method: "POST", body: JSON.stringify({ code }) });
        setUser(result.user); setEmailStep("request"); setNewEmail(""); setCode(""); showToast("Account email updated");
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update your email. Try again."); }
    finally { setBusy(false); }
  };
  return <Shell>
    <h1 className="text-[26px] font-semibold text-ink">Profile settings</h1>
    <p className="mt-2 text-[15px] text-ink-soft">Update the information fans see on your creator page.</p>
    <div className="mt-6 flex max-w-[436px] items-center gap-3 rounded-xl border border-line bg-mist p-4">
      <Mail className="size-5 text-subtle" />
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{user?.email}</p><p className="mt-0.5 text-xs text-subtle">Account email</p></div>
      {user?.emailVerified && <BadgeCheck className="size-5 text-success" aria-label="Email verified" />}
    </div>
    <form onSubmit={updateEmail} className="mt-3 max-w-[436px] rounded-xl border border-line p-4">
      <label htmlFor="new-account-email" className="text-sm font-medium text-ink">{emailStep === "request" ? "Change account email" : "Verify new email"}</label>
      {emailStep === "request" ? <input id="new-account-email" type="email" required autoComplete="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="new@email.com" className={`${inputClass} mt-2`} /> : <OtpInput value={code} onChange={(value) => { setCode(value); setError(""); }} error={Boolean(error)} label="New email verification code" className="mt-2" />}
      {error && <FieldError className="mt-2">{error}</FieldError>}
      <PrimaryButton type="submit" disabled={busy || (emailStep === "verify" && code.length !== 6)} className="mt-3 h-10 text-sm">{busy ? "Please wait…" : emailStep === "request" ? "Send verification code" : "Verify and update email"}</PrimaryButton>
    </form>
    <div className="mt-6"><ProfileStep onDone={async () => { showToast("Profile updated"); await navigate({ to: "/dashboard" }); }} /></div>
  </Shell>;
}
