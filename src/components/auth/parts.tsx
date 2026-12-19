import { ArrowLeft, Eye, EyeOff, TriangleAlert } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SignCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("w-full max-w-[556px] rounded-3xl border border-line bg-white p-6 font-sans shadow-modal sm:p-12", className)}>
      {children}
    </div>
  );
}

export function ProfileCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "w-full max-w-[436px] rounded-2xl border border-line bg-white p-6 font-inter shadow-modal sm:p-10",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PrimaryButton({
  children,
  disabled,
  onClick,
  type = "button",
  tone = "ink",
  className,
}: {
  children: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  tone?: "ink" | "brand" | "muted";
  className?: string;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-12 w-full items-center justify-center rounded-lg text-base font-semibold transition-colors",
        disabled
          ? "bg-disabled text-disabled-foreground"
          : tone === "brand"
            ? "bg-brand text-white hover:bg-brand/90"
            : tone === "muted"
              ? "bg-faint text-white hover:bg-subtle"
              : "bg-ink text-white hover:bg-ink-soft",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back"
      className="-ml-1 flex size-6 items-center justify-center text-subtle hover:text-ink"
    >
      <ArrowLeft className="size-4" strokeWidth={1.5} />
    </button>
  );
}

export function IdentityChip({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="mt-6 flex h-14 items-center justify-between rounded-lg bg-sand px-4">
      <span className="min-w-0 truncate text-base text-text">{value}</span>
      <button type="button" onClick={onEdit} className="shrink-0 text-base font-semibold text-ink">
        Edit
      </button>
    </div>
  );
}

export function FieldError({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p role="alert" className={cn("flex items-start gap-2 text-sm text-danger", className)}>
      <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-danger" strokeWidth={1.75} />
      <span>{children}</span>
    </p>
  );
}

export function OtpInput({ value, onChange, error, label = "Verification code", className }: { value: string; onChange: (value: string) => void; error?: boolean; label?: string; className?: string }) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, index) => value[index] || "");

  const fill = (index: number, raw: string) => {
    const incoming = raw.replace(/\D/g, "");
    const next = [...digits];
    if (incoming.length > 1) {
      incoming.slice(0, 6 - index).split("").forEach((digit, offset) => { next[index + offset] = digit; });
      onChange(next.join("").slice(0, 6));
      refs.current[Math.min(index + incoming.length, 5)]?.focus();
      return;
    }
    next[index] = incoming.slice(-1);
    onChange(next.join(""));
    if (incoming && index < 5) refs.current[index + 1]?.focus();
  };

  return <div role="group" aria-label={label} className={cn("mt-6 grid grid-cols-6 gap-2", className)}>
    {digits.map((digit, index) => <input
      key={index}
      ref={(element) => { refs.current[index] = element; }}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      maxLength={6}
      autoFocus={index === 0}
      autoComplete={index === 0 ? "one-time-code" : "off"}
      aria-label={`${label} digit ${index + 1}`}
      aria-invalid={Boolean(error)}
      value={digit}
      onChange={(event) => fill(index, event.target.value)}
      onPaste={(event) => { event.preventDefault(); fill(index, event.clipboardData.getData("text")); }}
      onKeyDown={(event) => {
        if (event.key === "Backspace" && !digit && index > 0) refs.current[index - 1]?.focus();
        if (event.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus();
        if (event.key === "ArrowRight" && index < 5) refs.current[index + 1]?.focus();
      }}
      className={cn("h-12 min-w-0 rounded-md border bg-white text-center text-lg text-ink outline-hidden transition-colors focus:border-ink", error ? "border-danger" : "border-line")}
    />)}
  </div>;
}

export const inputClass =
  "h-14 w-full rounded-lg border border-line bg-white px-4 text-base text-ink outline-hidden placeholder:text-subtle focus:border-ink";

export function PasswordInput({
  value,
  onChange,
  name,
  placeholder,
  invalid,
  onBlur,
  label,
}: {
  value?: string;
  onChange?: (v: string) => void;
  name?: string;
  placeholder: string;
  invalid?: boolean;
  onBlur?: () => void;
  label: string;
}) {
  const [show, setShow] = useState(false);
  const [internalValue, setInternalValue] = useState("");
  const currentValue = value ?? internalValue;
  return (
    <div className="relative mt-6">
      <input
        aria-label={label}
        name={name}
        autoFocus
        type={show ? "text" : "password"}
        value={currentValue}
        onChange={(e) => { setInternalValue(e.target.value); onChange?.(e.target.value); }}
        onBlur={onBlur}
        placeholder={placeholder}
        className={cn(inputClass, "pr-12", invalid && "border-danger focus:border-danger")}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute top-1/2 right-4 -translate-y-1/2 text-ink"
      >
        {show ? <EyeOff className="size-5" strokeWidth={1.5} /> : <Eye className="size-5" strokeWidth={1.5} />}
      </button>
    </div>
  );
}

export function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function AppleLogo() {
  return (
    <svg viewBox="0 0 384 512" className="h-5 w-4" fill="currentColor" aria-hidden="true">
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}
