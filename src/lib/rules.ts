// Pure rules shared by the sign-up and availability screens.

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** 8+ characters with a letter, a number and a symbol. */
export function isStrongPassword(value: string): boolean {
  return (
    value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value)
  );
}

export const TAKEN_USERNAMES = ["maya", "creator", "admin", "karina"];

export function isUsernameTaken(username: string): boolean {
  return TAKEN_USERNAMES.includes(username.trim().toLowerCase());
}

export function usernameSuggestions(username: string, first: string, last: string): string[] {
  const u = username.trim().toLowerCase();
  const l = last.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const f = first.trim().toLowerCase().replace(/[^a-z0-9]/g, "") || u;
  return [l ? `${f}.${l}` : `${u}.official`, `${u}_${l.charAt(0) || "x"}`, `its${u}`];
}

export type Slot = { start: number; end: number };

/** Minutes since midnight to "10:00 AM". */
export function formatTime(minutes: number, withMeridiem = true): string {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const base = `${h12}:${String(m).padStart(2, "0")}`;
  return withMeridiem ? `${base} ${h24 < 12 ? "AM" : "PM"}` : base;
}

/** "10:00 AM – 1:00 PM", or "3:00 – 6:00 PM" when both ends share AM/PM. */
export function formatRange(slot: Slot): string {
  const same = slot.start < 720 === slot.end < 720;
  return `${formatTime(slot.start, !same)} – ${formatTime(slot.end)}`;
}

/** A start time is "in use" when it falls inside hours the day already has. */
export function isTimeInUse(minutes: number, slots: Slot[]): boolean {
  return slots.some((s) => minutes >= s.start && minutes <= s.end);
}

export function overlaps(candidate: Slot, slots: Slot[]): boolean {
  return slots.some((s) => candidate.start < s.end && candidate.end > s.start);
}

export function sameSlots(a: Slot[], b: Slot[]): boolean {
  return a.length === b.length && a.every((s, i) => s.start === b[i]?.start && s.end === b[i]?.end);
}
