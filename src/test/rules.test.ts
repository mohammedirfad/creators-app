import { describe, expect, it } from "vitest";
import {
  formatRange,
  isStrongPassword,
  isTimeInUse,
  isValidEmail,
  overlaps,
  usernameSuggestions,
} from "@/lib/rules";

describe("sign-up rules", () => {
  it("needs 8+ characters with a letter, a number and a symbol", () => {
    expect(isStrongPassword("weak123")).toBe(false);
    expect(isStrongPassword("weak1234")).toBe(false);
    expect(isStrongPassword("Str0ng!pass")).toBe(true);
  });

  it("rejects an email without a domain", () => {
    expect(isValidEmail("aanya.kapoor")).toBe(false);
    expect(isValidEmail("aanya@example.com")).toBe(true);
  });

  it("suggests the usernames shown in the design", () => {
    expect(usernameSuggestions("aanya", "Aanya", "Kapoor")).toEqual([
      "aanya.kapoor",
      "aanya_k",
      "itsaanya",
    ]);
  });
});

describe("weekly hours rules", () => {
  it("drops the first AM/PM when both ends share it", () => {
    expect(formatRange({ start: 600, end: 780 })).toBe("10:00 AM – 1:00 PM");
    expect(formatRange({ start: 900, end: 1080 })).toBe("3:00 – 6:00 PM");
  });

  it("greys out times already inside the day's hours", () => {
    const monday = [
      { start: 600, end: 780 },
      { start: 900, end: 1080 },
    ];
    expect(isTimeInUse(17 * 60 + 30, monday)).toBe(true);
    expect(isTimeInUse(18 * 60, monday)).toBe(true);
    expect(isTimeInUse(18 * 60 + 30, monday)).toBe(false);
    expect(overlaps({ start: 1020, end: 1140 }, monday)).toBe(true);
    expect(overlaps({ start: 1140, end: 1260 }, monday)).toBe(false);
  });
});
