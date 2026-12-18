import { useSyncExternalStore } from "react";
import type { Slot } from "./rules";

// In-memory state for the clickable prototype. Nothing is saved anywhere.

export type DayKey = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
export const DAYS: DayKey[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export type DayHours = { on: boolean; slots: Slot[] };
export type Unavailable = { id: string; from: string; to: string; note: string };
export type Availability = {
  timezone: string;
  week: Record<DayKey, DayHours>;
  unavailable: Unavailable[];
  breakBetween: string;
  notice: string;
  bookUpTo: string;
  videoPrice: number;
  voicePrice: number;
};

export type CallRequest = {
  id: string;
  name: string;
  handle: string;
  history: string;
  fanSince: string;
  kind: "Video" | "Voice";
  minutes: number;
  price: number;
  when: string;
  whenLong: string;
  short: string;
  respondIn: string;
  note?: string;
  message: string;
  messageLong: string;
  their: string;
  dow: string;
  day: number;
  time: string;
};

export type Upcoming = {
  id: string;
  name: string;
  dow: string;
  day: number;
  time: string;
  kind: "Video" | "Voice";
  minutes: number;
  price: number;
  today?: boolean;
};

export type CallState = "later" | "soon" | "live";
export type Toast = { id: number; text: string; undo?: () => void };

export type DemoState = {
  profile: { first: string; last: string; username: string; photo: string | null };
  accent: string;
  font: string;
  setupDone: boolean;
  availability: Availability;
  requests: CallRequest[];
  upcoming: Upcoming[];
  callState: CallState;
  toast: Toast | null;
};

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

export const RECOMMENDED_RULES = { breakBetween: "15 min", notice: "24 hours", bookUpTo: "30 days ahead" };

export const initialState: DemoState = {
  profile: { first: "Aanya", last: "Kapoor", username: "aanya", photo: null },
  accent: "purple",
  font: "Geist",
  setupDone: false,
  availability: {
    timezone: "Asia/Kolkata (IST)",
    week: {
      Monday: { on: true, slots: [{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }] },
      Tuesday: { on: true, slots: [{ start: h(10), end: h(13) }, { start: h(14), end: h(18) }] },
      Wednesday: { on: true, slots: [{ start: h(10), end: h(18) }] },
      Thursday: { on: true, slots: [{ start: h(11), end: h(13) }, { start: h(14), end: h(18) }] },
      Friday: { on: true, slots: [{ start: h(10), end: h(16) }] },
      Saturday: { on: true, slots: [{ start: h(11), end: h(14) }] },
      Sunday: { on: false, slots: [] },
    },
    unavailable: [{ id: "travelling", from: "2026-10-15", to: "2026-10-18", note: "Travelling" }],
    ...RECOMMENDED_RULES,
    videoPrice: 1500,
    voicePrice: 800,
  },
  requests: [
    {
      id: "priya",
      name: "Priya Sharma",
      handle: "@priya.wellness",
      history: "First-time booking",
      fanSince: "Fan since Aug 2026",
      kind: "Video",
      minutes: 30,
      price: 1500,
      when: "Thu, Oct 8 · 4:00 – 4:30 PM",
      whenLong: "Thu, Oct 8 · 4:00 – 4:30 PM IST",
      short: "Thu, Oct 8 · 4:00 PM",
      respondIn: "22h",
      note: "1 other request for this time · the first one you accept gets the slot",
      message: "Excited to chat about my wellness routine — first time booking!",
      messageLong:
        "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
      their: "her",
      dow: "THU",
      day: 8,
      time: "4:00 – 4:30 PM",
    },
    {
      id: "rohan",
      name: "Rohan Mehta",
      handle: "@rohan.lifts",
      history: "Booked 2 calls before",
      fanSince: "Fan since Mar 2026",
      kind: "Voice",
      minutes: 15,
      price: 800,
      when: "Fri, Oct 9 · 11:00 – 11:15 AM",
      whenLong: "Fri, Oct 9 · 11:00 – 11:15 AM IST",
      short: "Fri, Oct 9 · 11:00 AM",
      respondIn: "40h",
      message: "Quick fitness Q&A, following up on your last reel.",
      messageLong: "Quick fitness Q&A, following up on your last reel.",
      their: "his",
      dow: "FRI",
      day: 9,
      time: "11:00 – 11:15 AM",
    },
  ],
  upcoming: [
    { id: "kabir", name: "Kabir Singh", dow: "TODAY", day: 5, time: "4:00 – 4:30 PM", kind: "Video", minutes: 30, price: 1500, today: true },
    { id: "ananya", name: "Ananya Rao", dow: "WED", day: 7, time: "6:00 – 6:15 PM", kind: "Voice", minutes: 15, price: 800 },
    { id: "meera", name: "Meera Iyer", dow: "SAT", day: 10, time: "12:00 – 12:30 PM", kind: "Video", minutes: 30, price: 1500 },
  ],
  callState: "later",
  toast: null,
};

let state: DemoState = initialState;
const listeners = new Set<() => void>();

export function getDemo(): DemoState {
  return state;
}

export function setDemo(update: Partial<DemoState> | ((s: DemoState) => Partial<DemoState>)) {
  const patch = typeof update === "function" ? update(state) : update;
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

let toastId = 0;
export function showToast(text: string, undo?: () => void) {
  toastId += 1;
  setDemo({ toast: undo ? { id: toastId, text, undo } : { id: toastId, text } });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useDemo(): DemoState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initialState,
  );
}

export const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
