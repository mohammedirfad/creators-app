import { useNavigate } from "@tanstack/react-router";
import { Mail, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { isStrongPassword, isValidEmail } from "@/lib/rules";
import { apiRequest, ApiError, useAuth, type AuthUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { AppleLogo, BackButton, FieldError, GoogleLogo, IdentityChip, OtpInput, PasswordInput, PrimaryButton, SignCard, inputClass } from "./parts";
import { ProfileStep } from "./ProfileStep";

type Step = "email" | "phone" | "phone-otp" | "login" | "create" | "otp" | "reset" | "profile";
type OtpPurpose = "verify" | "login";
const passwordError = "Password must be 8+ characters and include a letter, a number, and a symbol.";

export function AuthFlow({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [mockOtp, setMockOtp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [purpose, setPurpose] = useState<OtpPurpose>("verify");
  const [afterOtp, setAfterOtp] = useState<"profile" | "dashboard">("dashboard");

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
    };
  }, []);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await task(); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  };
  const startOtp = (otpPurpose: OtpPurpose, destination: "profile" | "dashboard") => {
    setPurpose(otpPurpose);
    setAfterOtp(destination);
    setStep("otp");
  };
  const continueAfterAuth = async (user: AuthUser, forceProfile = false) => {
    setUser(user);
    if (forceProfile || !user.profileComplete) {
      setStep("profile");
      return;
    }
    onClose();
    await navigate({ to: "/dashboard" });
  };

  return <div className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-white/50 backdrop-blur-[3px]" onMouseDown={(e) => { if (e.target === e.currentTarget && step !== "profile") onClose(); }}>
    <div role="dialog" aria-modal="true" aria-label="Sign in or sign up" className="pointer-events-none flex min-h-full items-center justify-center p-4 py-6 *:pointer-events-auto">
      {step === "email" && <SignCard className="!max-w-[560px] !p-0 overflow-hidden rounded-[24px]">
        <div className="px-6 pt-7 pb-6 sm:px-10 sm:pt-8 sm:pb-6">
          <div className="text-center">
            <div className="mx-auto size-16 rounded-full bg-checker" />
            <h2 className="mt-5 text-xl font-semibold text-text">Welcome to Creators.app</h2>
            <p className="mt-1 text-base text-subtle">Sign in or create an account with your email.</p>
          </div>
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (!isValidEmail(email)) setError("Please enter a valid email address."); else { setError(""); setStep("login"); } }}>
            <div className="mt-6 flex items-center justify-between gap-4">
              <label htmlFor="auth-email" className="text-base font-semibold text-text">Email</label>
              <button type="button" onClick={() => { setError(""); setStep("phone"); }} className="flex items-center gap-2 text-base font-semibold text-subtle hover:text-ink">
                <Smartphone className="size-[18px]" strokeWidth={1.8} />Use Mobile Number
              </button>
            </div>
            <input id="auth-email" autoFocus type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="you@email.com" aria-invalid={Boolean(error)} className={cn(inputClass, "mt-4 h-14 px-4 text-base", error && "border-danger")} />
            {error && <FieldError className="mt-2">{error}</FieldError>}
            <PrimaryButton type="submit" className="mt-4 h-12 text-base" disabled={!email.trim()}>Continue with Email</PrimaryButton>
          </form>
          <p className="mt-4 text-center text-sm text-subtle">
            New to Creators.app?{" "}
            <button type="button" onClick={() => { if (!isValidEmail(email)) { setError("Please enter a valid email address."); return; } setError(""); setStep("create"); }} className="font-semibold text-ink hover:underline">
              Sign up with email
            </button>
          </p>
        </div>
        <div className="border-t border-line px-6 py-5 sm:px-10 sm:py-6">
          <div className="grid gap-3">
            <button type="button" className="flex h-11 items-center justify-center gap-3 rounded-xl border border-line bg-white text-base font-semibold text-text transition-colors hover:bg-mist">
              <GoogleLogo />Sign in with Google
            </button>
            <button type="button" className="flex h-11 items-center justify-center gap-3 rounded-xl border border-line bg-white text-base font-semibold text-text transition-colors hover:bg-mist">
              <AppleLogo />Sign in with Apple
            </button>
          </div>
        </div>
      </SignCard>}

      {step === "phone" && <SignCard><BackButton onClick={() => { setError(""); setStep("email"); }} />
        <h2 className="mt-8 text-xl font-medium text-text">Continue with your phone</h2><p className="mt-2 text-base text-subtle">Verify your number to sign in or create a new account.</p>
        <form onSubmit={(e) => { e.preventDefault(); void run(async () => { const result = await apiRequest<{ mockOtp: string }>("/auth/phone-otp", { method: "POST", body: JSON.stringify({ phone }) }); setMockOtp(result.mockOtp); setStep("phone-otp"); }); }}>
          <label htmlFor="auth-phone" className="mt-6 block text-sm font-medium text-text">Phone number</label>
          <input id="auth-phone" autoFocus type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => { setPhone(e.target.value.replace(/[^\d+ ()-]/g, "")); setError(""); }} placeholder="+91 98765 43210" className={cn(inputClass, "mt-2", error && "border-danger")} />
          {error && <FieldError className="mt-2">{error}</FieldError>}
          <PrimaryButton type="submit" className="mt-5" disabled={busy || phone.replace(/\D/g, "").length < 10}>{busy ? "Generating code…" : "Send code"}</PrimaryButton>
        </form>
        <button type="button" onClick={() => { setError(""); setStep("email"); }} className="mt-5 flex w-full items-center justify-center gap-2 text-sm font-medium text-ink hover:underline"><Mail className="size-4" />Use Email</button>
      </SignCard>}

      {step === "phone-otp" && <PhoneOtpStep phone={phone} mockOtp={mockOtp} busy={busy} error={error} onBack={() => setStep("phone")} onVerify={(code) => void run(async () => { const result = await apiRequest<{ user: AuthUser }>("/auth/phone-otp/verify", { method: "POST", body: JSON.stringify({ phone, code }) }); await continueAfterAuth(result.user); })} onResend={() => void run(async () => { const result = await apiRequest<{ mockOtp: string }>("/auth/phone-otp", { method: "POST", body: JSON.stringify({ phone }) }); setMockOtp(result.mockOtp); })} />}

      {step === "login" && <SignCard><BackButton onClick={() => setStep("email")} /><IdentityChip value={email} onEdit={() => setStep("email")} />
        <h2 className="mt-8 text-xl font-medium text-text">Sign in to your account</h2><p className="mt-2 text-base text-subtle">Use your password or get a one-time code by email.</p>
        <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); void run(async () => { let result: { user: AuthUser }; try { result = await apiRequest<{user: AuthUser}>("/auth/login", { method: "POST", body: JSON.stringify({ email, password: data.get("password") }) }); } catch (err) { if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") { startOtp("verify", "dashboard"); return; } throw err; } await continueAfterAuth(result.user); }); }}>
          <PasswordInput label="Password" name="password" placeholder="Enter your password" />
          {error && <FieldError className="mt-3">{error}</FieldError>}
          <button type="button" onClick={() => setStep("reset")} className="mt-3 block w-full text-right text-sm font-semibold text-ink hover:underline">Forgot password?</button>
          <PrimaryButton type="submit" className="mt-5" disabled={busy}>{busy ? "Signing in…" : "Log In"}</PrimaryButton>
        </form>
        <button type="button" onClick={() => void run(async () => { await apiRequest("/auth/login-otp", { method: "POST", body: JSON.stringify({ email }) }); startOtp("login", "dashboard"); })} className="mt-4 w-full text-sm font-medium text-ink hover:underline" disabled={busy}>Email me a sign-in code</button>
        <p className="mt-6 text-center text-sm text-subtle">New here? <button type="button" onClick={() => { setError(""); setStep("create"); }} className="font-semibold text-ink hover:underline">Create an account</button></p>
      </SignCard>}

      {step === "create" && <SignCard><BackButton onClick={() => setStep("email")} /><IdentityChip value={email} onEdit={() => setStep("email")} />
        <h2 className="mt-8 text-xl font-medium text-text">Create your account</h2><p className="mt-2 text-base text-subtle">We’ll email you a verification code.</p>
        <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); const password = String(data.get("password") || ""); if (!isStrongPassword(password)) { setError(passwordError); return; } void run(async () => { await apiRequest("/auth/register", { method: "POST", body: JSON.stringify({ email, password }) }); startOtp("verify", "profile"); }); }}>
          <PasswordInput label="Create password" name="password" placeholder="Use 8+ characters" />
          {error && <FieldError className="mt-3">{error}</FieldError>}
          <PrimaryButton type="submit" className="mt-5" disabled={busy}>{busy ? "Creating account…" : "Create Account"}</PrimaryButton>
        </form>
        <p className="mt-5 text-center text-sm text-subtle">Already have an account? <button type="button" onClick={() => { setError(""); setStep("login"); }} className="font-semibold text-ink hover:underline">Log in</button></p>
      </SignCard>}

      {step === "otp" && <OtpStep email={email} purpose={purpose} busy={busy} error={error} onBack={() => setStep(purpose === "verify" ? "create" : "login")} onUseLogin={() => { setError(""); setStep("login"); }} onVerify={(code) => void run(async () => { const result = await apiRequest<{user: AuthUser}>("/auth/otp/verify", { method: "POST", body: JSON.stringify({ email, code, purpose }) }); await continueAfterAuth(result.user, afterOtp === "profile"); })} onResend={() => void run(async () => { await apiRequest("/auth/otp/resend", { method: "POST", body: JSON.stringify({ email, purpose }) }); })} />}

      {step === "reset" && <ResetStep email={email} busy={busy} error={error} run={run} onBack={() => setStep("login")} onDone={() => setStep("login")} />}
      {step === "profile" && <ProfileStep onDone={async () => { onClose(); await navigate({ to: "/dashboard" }); }} />}
    </div>
  </div>;
}

function OtpStep({ email, purpose, busy, error, onBack, onUseLogin, onVerify, onResend }: { email: string; purpose: OtpPurpose; busy: boolean; error: string; onBack: () => void; onUseLogin: () => void; onVerify: (code: string) => void; onResend: () => void }) {
  const [code, setCode] = useState("");
  return <SignCard><BackButton onClick={onBack} /><h2 className="mt-8 text-xl font-medium text-text">Check your email</h2><p className="mt-2 text-base text-subtle">Enter the six-digit code sent to {email}.</p>
    <form onSubmit={(e) => { e.preventDefault(); onVerify(code); }}>
      <OtpInput value={code} onChange={(value) => setCode(value)} error={Boolean(error)} label="Email verification code" />
      {error && <FieldError className="mt-3">{error}</FieldError>}
      <PrimaryButton type="submit" className="mt-5" disabled={busy || code.length !== 6}>{busy ? "Verifying…" : "Verify email"}</PrimaryButton>
    </form><button type="button" onClick={onResend} disabled={busy} className="mt-5 w-full text-sm font-medium text-ink hover:underline">Resend code</button>
    {purpose === "verify" && <p className="mt-5 text-center text-sm text-subtle">Already verified? <button type="button" onClick={onUseLogin} className="font-semibold text-ink hover:underline">Sign in instead</button></p>}
  </SignCard>;
}

function PhoneOtpStep({ phone, mockOtp, busy, error, onBack, onVerify, onResend }: { phone: string; mockOtp: string; busy: boolean; error: string; onBack: () => void; onVerify: (code: string) => void; onResend: () => void }) {
  const [code, setCode] = useState("");
  return <SignCard><BackButton onClick={onBack} /><h2 className="mt-8 text-xl font-medium text-text">Verify your phone number</h2><p className="mt-2 text-base text-subtle">Enter the 6-digit code for {phone}.</p>
    <div role="status" className="mt-5 rounded-lg border border-line bg-mist p-3 text-sm text-ink"><strong>Mock OTP:</strong> {mockOtp}. No SMS was sent. This code signs you in or creates your account if you’re new.</div>
    <form onSubmit={(e) => { e.preventDefault(); onVerify(code); }}>
      <OtpInput value={code} onChange={(value) => setCode(value)} error={Boolean(error)} label="Phone verification code" className="mt-5" />
      {error && <FieldError className="mt-3">{error}</FieldError>}
      <PrimaryButton type="submit" className="mt-5" disabled={busy || code.length !== 6}>{busy ? "Verifying…" : "Verify"}</PrimaryButton>
    </form><button type="button" onClick={() => { setCode(""); onResend(); }} disabled={busy} className="mt-5 w-full text-sm font-medium text-ink hover:underline">Generate another mock code</button>
  </SignCard>;
}

function ResetStep({ email, busy, error, run, onBack, onDone }: { email: string; busy: boolean; error: string; run: (task: () => Promise<void>) => Promise<void>; onBack: () => void; onDone: () => void }) {
  const [sent, setSent] = useState(false);
  return <SignCard><BackButton onClick={onBack} /><IdentityChip value={email} onEdit={onBack} /><h2 className="mt-8 text-xl font-medium text-text">Reset your password</h2><p className="mt-2 text-base text-subtle">We’ll send a one-time reset code to your email.</p>
    {!sent ? <><PrimaryButton className="mt-6" disabled={busy} onClick={() => void run(async () => { await apiRequest("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }); setSent(true); })}>{busy ? "Sending…" : "Send reset code"}</PrimaryButton>{error && <FieldError className="mt-3">{error}</FieldError>}</> : <ResetForm email={email} busy={busy} error={error} run={run} onDone={onDone} />}
  </SignCard>;
}

function ResetForm({ email, busy, error, run, onDone }: { email: string; busy: boolean; error: string; run: (task: () => Promise<void>) => Promise<void>; onDone: () => void }) {
  const [code, setCode] = useState(""); const [password, setPassword] = useState("");
  return <form onSubmit={(e) => { e.preventDefault(); if (!isStrongPassword(password)) return; void run(async () => { await apiRequest("/auth/reset-password", { method: "POST", body: JSON.stringify({ email, code, password }) }); onDone(); }); }}>
    <label className="mt-5 block text-sm font-medium text-text">6-digit code</label><OtpInput value={code} onChange={setCode} error={Boolean(error)} label="Password reset code" className="mt-2" />
    <div className="mt-4"><PasswordInput label="New password" value={password} onChange={setPassword} placeholder="8+ characters, number and symbol" /></div>
    {error && <FieldError className="mt-3">{error}</FieldError>}
    {!isStrongPassword(password) && password && <FieldError className="mt-3">{passwordError}</FieldError>}
    <PrimaryButton type="submit" className="mt-5" disabled={busy || code.length !== 6 || !isStrongPassword(password)}>{busy ? "Updating…" : "Update password"}</PrimaryButton>
  </form>;
}
