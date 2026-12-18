import { createFileRoute, Link, useBlocker, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Globe,
  Plus,
  Shield,
  TriangleAlert,
  X,
} from "lucide-react";
import { useState } from "react";
import { inkBtn, Modal, outlineBtn, Shell } from "@/components/dashboard/Shell";
import {
  DAYS,
  RECOMMENDED_RULES,
  setDemo,
  showToast,
  useDemo,
  type Availability,
  type DayKey,
  type Unavailable,
} from "@/lib/demo-store";
import { formatRange, formatTime, isTimeInUse, overlaps, sameSlots, type Slot } from "@/lib/rules";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bookings/availability")({
  head: () => ({
    meta: [
      { title: "Availability & pricing — Creators.app" },
      { name: "description", content: "Set when people can book you, the days you're away, and what your calls cost." },
      { property: "og:title", content: "Availability & pricing — Creators.app" },
      { property: "og:description", content: "Set when people can book you, the days you're away, and what your calls cost." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AvailabilityPage,
});

const TIMES = Array.from({ length: 33 }, (_, i) => 6 * 60 + i * 30); // 6:00 AM – 10:00 PM
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT_MONTHS = MONTHS.map((m) => m.slice(0, 3));
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TODAY = "2026-10-05";
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const parse = (s: string) => new Date(`${s}T00:00:00`);
const pretty = (s: string) => {
  const d = parse(s);
  return `${SHORT_DAYS[d.getDay()]}, ${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`;
};
const card = "rounded-[20px] border border-line p-5 sm:p-[22px]";

type Editor = { day: DayKey; index: number | null; start: number; end: number; open: "start" | "end" | null };
type Tab = "availability" | "pricing";

function AvailabilityPage() {
  const { availability: saved, setupDone, profile, upcoming } = useDemo();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Availability>(saved);
  const [tab, setTab] = useState<Tab>("availability");
  const [saving, setSaving] = useState(false);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [copyFrom, setCopyFrom] = useState<DayKey | null>(null);
  const [adding, setAdding] = useState(false);
  const [askTab, setAskTab] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const blocker = useBlocker({ shouldBlockFn: () => dirty && !saving, withResolver: true, enableBeforeUnload: false });
  const link = `creator.link/${profile.username}`;

  const setDay = (day: DayKey, patch: Partial<Availability["week"][DayKey]>) =>
    setDraft((d) => ({ ...d, week: { ...d.week, [day]: { ...d.week[day], ...patch } } }));

  const save = (after?: () => void) => {
    setSaving(true);
    window.setTimeout(() => {
      const first = !setupDone;
      setDemo({ availability: draft, setupDone: true });
      setSaving(false);
      showToast("Availability saved · Your booked calls stay as they are");
      if (after) after();
      else if (first) navigate({ to: "/bookings" });
    }, 700);
  };

  const confirmEditor = () => {
    if (!editor) return;
    const others = draft.week[editor.day].slots.filter((_, i) => i !== editor.index);
    const slot = { start: editor.start, end: editor.end };
    if (slot.end <= slot.start || overlaps(slot, others)) return;
    setDay(editor.day, { slots: [...others, slot].sort((a, b) => a.start - b.start) });
    setEditor(null);
  };

  const openEditor = (day: DayKey, index: number | null) => {
    const slots = draft.week[day].slots;
    if (index !== null) {
      const s = slots[index]!;
      return setEditor({ day, index, start: s.start, end: s.end, open: null });
    }
    const lastEnd = slots.length ? slots[slots.length - 1]!.end : 9 * 60;
    const start = TIMES.find((t) => t > lastEnd && !isTimeInUse(t, slots)) ?? TIMES[0]!;
    setEditor({ day, index: null, start, end: Math.min(start + 120, 22 * 60 + 30), open: "start" });
  };

  return (
    <Shell>
      <Link to="/bookings" className="flex w-fit items-center gap-2 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="size-3.5" strokeWidth={1.5} /> Bookings
      </Link>
      <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold">Availability &amp; pricing</h1>
          <p className="mt-2 text-[15px] text-ink-soft">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative flex h-11 items-center rounded-xl border border-line pl-10 text-sm font-medium">
            <Globe className="pointer-events-none absolute left-4 size-3.5" strokeWidth={1.5} />
            <select
              aria-label="Time zone"
              value={draft.timezone}
              onChange={(e) => setDraft((d) => ({ ...d, timezone: e.target.value }))}
              className="h-full appearance-none bg-transparent pr-9 outline-hidden"
            >
              {["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "Europe/London (GMT)", "America/New_York (EST)"].map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 size-3.5" strokeWidth={1.5} />
          </label>
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={() => save()}
            className={cn("h-11 rounded-xl px-5 text-[15px] font-semibold", dirty || saving ? "bg-ink text-white hover:bg-ink-soft" : "bg-sand text-disabled-foreground")}
          >
            {saving ? "Saving…" : "Save availability"}
          </button>
        </div>
      </div>

      <div className="mt-5 inline-flex gap-1 rounded-xl border border-line p-1" role="tablist">
        {(
          [
            ["availability", "Availability", CalendarDays],
            ["pricing", "Pricing", CircleDollarSign],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              if (id === tab) return;
              if (id === "pricing" && dirty) return setAskTab(true);
              setTab(id);
            }}
            className={cn("flex h-[38px] items-center gap-2.5 rounded-lg px-5 text-[15px] font-medium", tab === id ? "bg-ink text-white" : "text-ink-soft hover:bg-mist")}
          >
            <Icon className="size-3.5" strokeWidth={1.5} /> {label}
          </button>
        ))}
      </div>

      {tab === "pricing" ? (
        <section className={cn(card, "mt-6 max-w-[756px]")}>
          <h2 className="text-[17px] font-medium">Call prices</h2>
          <p className="mt-2.5 text-sm text-ink-soft">What fans pay to book you. Payment is held safely until you accept a request.</p>
          <div className="mt-4 divide-y divide-line">
            {(
              [
                ["videoPrice", "Video call · 30 min"],
                ["voicePrice", "Voice call · 15 min"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-4 py-4 text-[15px] font-medium">
                {label}
                <span className="flex h-[34px] items-center rounded-lg border border-line px-3 text-sm">
                  ₹
                  <input
                    inputMode="numeric"
                    value={draft[key]}
                    onChange={(e) => setDraft((d) => ({ ...d, [key]: Math.min(Number(e.target.value.replace(/\D/g, "")) || 0, 999999) }))}
                    className="w-20 bg-transparent pl-1 text-right outline-hidden"
                  />
                </span>
              </label>
            ))}
          </div>
        </section>
      ) : (
        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <section className={cn(card, "self-start")}>
            <h2 className="text-[17px] font-medium">Weekly hours</h2>
            <p className="mt-2.5 text-sm leading-[1.4] text-ink-soft">
              Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.
            </p>
            <div className="mt-3 divide-y divide-line">
              {DAYS.map((day) => {
                const d = draft.week[day];
                const editing = editor?.day === day ? editor : null;
                return (
                  <div key={day} className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3.5 sm:grid-cols-[auto_104px_minmax(0,1fr)_auto]">
                    <input
                      type="checkbox"
                      aria-label={`${day} available`}
                      checked={d.on}
                      onChange={(e) => setDay(day, { on: e.target.checked, slots: e.target.checked && d.slots.length === 0 ? [{ start: 600, end: 840 }] : d.slots })}
                      className="size-[22px] rounded-md accent-ink"
                    />
                    <span className={cn("text-[15px] font-medium", !d.on && "font-normal text-subtle")}>{day}</span>
                    <div className="col-span-3 row-start-2 min-w-0 sm:col-span-1 sm:row-start-auto">
                      {d.on ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {d.slots.map((s, i) =>
                            editing?.index === i ? null : (
                              <button key={`${s.start}-${s.end}`} type="button" onClick={() => openEditor(day, i)} className="h-[34px] rounded-lg border border-line px-3 text-sm font-medium shadow-xs hover:bg-mist">
                                {formatRange(s)}
                              </button>
                            ),
                          )}
                          {!editing && (
                            <button type="button" aria-label={`Add hours on ${day}`} onClick={() => openEditor(day, null)} className="flex size-[32px] items-center justify-center rounded-lg border border-line shadow-xs hover:bg-mist">
                              <Plus className="size-3.5" strokeWidth={1.75} />
                            </button>
                          )}
                          {editing && <SlotEditor editor={editing} slots={d.slots} setEditor={setEditor} onConfirm={confirmEditor} onRemove={() => {
                            if (editing.index !== null) setDay(day, { slots: d.slots.filter((_, i) => i !== editing.index) });
                            setEditor(null);
                          }} />}
                        </div>
                      ) : (
                        <span className="text-sm text-subtle">Unavailable</span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!d.on}
                      onClick={() => setCopyFrom(copyFrom === day ? null : day)}
                      aria-label={`Copy ${day}’s hours`}
                      className={cn("col-start-3 row-start-1 text-[13px] sm:col-start-auto sm:row-start-auto", copyFrom === day ? "font-semibold text-ink" : "text-subtle hover:text-ink", !d.on && "opacity-50")}
                    >
                      Copy
                    </button>
                    {copyFrom === day && (
                      <CopyPopover
                        from={day}
                        week={draft.week}
                        onClose={() => setCopyFrom(null)}
                        onCopy={(targets) => {
                          setDraft((dr) => {
                            const week = { ...dr.week };
                            targets.forEach((t) => {
                              week[t] = { on: true, slots: d.slots.map((s) => ({ ...s })) };
                            });
                            return { ...dr, week };
                          });
                          setCopyFrom(null);
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl bg-mist px-4 py-3.5 text-[13px] leading-normal">
              <Shield className="mt-0.5 size-3.5" strokeWidth={1.5} />
              Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.
            </p>
          </section>

          <div className="space-y-5">
            <section className={card}>
              <h2 className="text-[15px] font-semibold">Unavailable days</h2>
              <p className="mt-4 text-xs leading-[1.45] text-ink-soft">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
              <ul className="mt-3 space-y-2">
                {draft.unavailable.map((u) => {
                  const a = parse(u.from);
                  const b = parse(u.to);
                  return (
                    <li key={u.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 rounded-xl bg-mist px-3.5 py-2.5">
                      <span className="text-center">
                        <span className="block text-[10px] text-subtle">{SHORT_MONTHS[a.getMonth()]!.toUpperCase()}</span>
                        <span className="block text-[15px] font-medium">{u.from === u.to ? a.getDate() : `${a.getDate()}–${b.getDate()}`}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{u.note || "Unavailable"}</span>
                        <span className="block text-xs text-ink-soft">Unavailable all day</span>
                      </span>
                      <button type="button" aria-label={`Remove ${u.note || "unavailable days"}`} onClick={() => setDraft((d) => ({ ...d, unavailable: d.unavailable.filter((x) => x.id !== u.id) }))} className="text-subtle hover:text-ink">
                        <X className="size-3.5" strokeWidth={1.5} />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button type="button" onClick={() => setAdding(true)} className={cn(outlineBtn, "mt-3.5 h-9 w-full text-sm font-semibold")}>
                Add unavailable days
              </button>
            </section>

            <section className={card}>
              <h2 className="text-[15px] font-semibold">Booking rules</h2>
              <p className="mt-4 text-xs text-ink-soft">Recommended settings — most creators keep these.</p>
              <div className="mt-3.5 space-y-3.5">
                {(
                  [
                    ["breakBetween", "Break between calls", ["None", "5 min", "10 min", "15 min", "30 min"]],
                    ["notice", "Notice before a booking", ["2 hours", "12 hours", "24 hours", "48 hours"]],
                    ["bookUpTo", "Book up to", ["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"]],
                  ] as const
                ).map(([key, label, options]) => (
                  <label key={key} className="flex items-center justify-between gap-3 text-sm font-medium">
                    {label}
                    <span className="relative flex h-[34px] items-center rounded-lg bg-mist">
                      <select value={draft[key]} onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))} className="h-full appearance-none bg-transparent pr-8 pl-3 font-medium outline-hidden">
                        {options.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5 text-subtle" strokeWidth={1.5} />
                    </span>
                  </label>
                ))}
              </div>
              <button type="button" onClick={() => setDraft((d) => ({ ...d, ...RECOMMENDED_RULES }))} className="mt-4 text-[13px] font-semibold hover:underline">
                Reset to recommended
              </button>
            </section>

            <section className={card}>
              <h2 className="text-[15px] font-semibold">Barter collaborations</h2>
              <p className="mt-4 text-xs leading-[1.45] text-ink-soft">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
              <p className="mt-2.5 flex items-center gap-2.5 text-[13px] font-semibold">
                <span className="size-2 shrink-0 rounded-full bg-ink" /> Available to you — under 10,000 Instagram followers
              </p>
              <p className="mt-3 text-xs leading-[1.45] text-ink-soft">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
            </section>
          </div>
        </div>
      )}

      {setupDone && (
        <div className="mt-8 flex justify-end">
          <div className="inline-flex items-center gap-3 rounded-full border border-line bg-white py-1.5 pr-1.5 pl-4 shadow-pop">
            <Globe className="size-4" strokeWidth={1.5} />
            <span className="min-w-0">
              <span className="block text-[11px] text-ink-soft">Your booking page</span>
              <span className="block truncate text-sm font-semibold">{link}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(`https://${link}`);
                showToast("Booking link copied");
              }}
              className={cn(outlineBtn, "h-9 rounded-full text-sm font-semibold")}
            >
              Copy
            </button>
            <button type="button" onClick={() => showToast("The public booking page isn't part of this prototype yet")} className={cn(inkBtn, "h-9 rounded-full text-sm font-semibold")}>
              <ArrowUpRight className="size-3.5" strokeWidth={1.5} /> Open
            </button>
          </div>
        </div>
      )}

      {adding && (
        <AddUnavailable
          existing={draft.unavailable}
          booked={upcoming.map((u) => ({ name: u.name, date: iso(2026, 9, u.day), time: `${u.time.split(" – ")[0]} ${u.time.slice(-2)}`, kind: u.kind }))}
          onClose={() => setAdding(false)}
          onAdd={(u) => {
            setDraft((d) => ({ ...d, unavailable: [...d.unavailable, u].sort((a, b) => a.from.localeCompare(b.from)) }));
            setAdding(false);
          }}
        />
      )}

      {askTab && (
        <Modal label="Save changes to availability" onClose={() => setAskTab(false)} className="max-w-[464px] p-6">
          <h2 className="text-lg font-medium">Save changes to availability?</h2>
          <p className="mt-3.5 text-[15px] leading-normal text-ink-soft">You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost.</p>
          <div className="mt-3.5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setDraft(saved);
                setAskTab(false);
                setTab("pricing");
              }}
              className={cn(outlineBtn, "h-11 font-semibold")}
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => {
                setAskTab(false);
                save(() => setTab("pricing"));
              }}
              className={cn(inkBtn, "h-11 font-semibold")}
            >
              Save availability
            </button>
          </div>
          <button type="button" onClick={() => setAskTab(false)} className="mt-4 w-full text-sm font-semibold hover:underline">
            Stay on Availability
          </button>
        </Modal>
      )}

      {blocker.status === "blocked" && (
        <Modal label="Save changes before leaving" onClose={() => blocker.reset()} className="max-w-[464px] p-6">
          <h2 className="text-lg font-medium">Save changes to availability?</h2>
          <p className="mt-3.5 text-[15px] leading-normal text-ink-soft">You changed your weekly hours. If you leave now, these changes won’t be saved.</p>
          <div className="mt-3.5 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => blocker.proceed()} className={cn(outlineBtn, "h-11 font-semibold")}>
              Discard
            </button>
            <button type="button" onClick={() => save(() => blocker.proceed())} className={cn(inkBtn, "h-11 font-semibold")}>
              Save and leave
            </button>
          </div>
          <button type="button" onClick={() => blocker.reset()} className="mt-4 w-full text-sm font-semibold hover:underline">
            Keep editing
          </button>
        </Modal>
      )}
    </Shell>
  );
}

function SlotEditor({
  editor,
  slots,
  setEditor,
  onConfirm,
  onRemove,
}: {
  editor: Editor;
  slots: Slot[];
  setEditor: (e: Editor | null) => void;
  onConfirm: () => void;
  onRemove: () => void;
}) {
  const others = slots.filter((_, i) => i !== editor.index);
  const nextStart = Math.min(...others.filter((s) => s.start > editor.start).map((s) => s.start), 24 * 60);
  const options = editor.open === "end" ? TIMES.map((t) => t + 30).filter((t) => t > editor.start && t <= nextStart) : TIMES;
  const valid = editor.end > editor.start && !overlaps({ start: editor.start, end: editor.end }, others);
  const trigger = (which: "start" | "end") => (
    <button
      type="button"
      aria-label={which === "start" ? "Start time" : "End time"}
      aria-expanded={editor.open === which}
      onClick={() => setEditor({ ...editor, open: editor.open === which ? null : which })}
      className={cn("flex h-[34px] items-center gap-2.5 rounded-lg bg-white px-3 text-sm font-medium", editor.open === which ? "border-2 border-ink" : "border border-line")}
    >
      {formatTime(which === "start" ? editor.start : editor.end)} <ChevronDown className="size-3 text-subtle" strokeWidth={1.5} />
    </button>
  );
  return (
    <div className="relative flex w-fit flex-wrap items-center gap-2 rounded-xl bg-mist p-1.5">
      {trigger("start")}
      <span className="text-subtle">–</span>
      {trigger("end")}
      <button type="button" aria-label="Confirm hours" disabled={!valid} onClick={onConfirm} className={cn("flex size-[30px] items-center justify-center rounded-lg text-white", valid ? "bg-ink" : "bg-disabled-foreground")}>
        <Check className="size-3.5" strokeWidth={2} />
      </button>
      <button type="button" aria-label={editor.index === null ? "Cancel" : "Remove hours"} onClick={onRemove} className="flex size-[30px] items-center justify-center rounded-lg border border-line bg-white text-subtle">
        <X className="size-3.5" strokeWidth={1.5} />
      </button>
      {editor.open && (
        <>
          <button type="button" aria-label="Close list" className="fixed inset-0 z-10 cursor-default" onClick={() => setEditor({ ...editor, open: null })} />
          <div className={cn("absolute top-full z-20 mt-1.5 w-[200px] rounded-xl border border-line bg-white p-1.5 shadow-pop", editor.open === "end" ? "left-28" : "left-1.5")}>
            <ul role="listbox" className="max-h-[216px] overflow-y-auto">
              {options.map((t) => {
                const used = editor.open === "start" && isTimeInUse(t, others);
                const selected = t === (editor.open === "start" ? editor.start : editor.end);
                return (
                  <li key={t}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      disabled={used}
                      ref={selected ? (el) => el?.scrollIntoView({ block: "center" }) : undefined}
                      onClick={() =>
                        setEditor(
                          editor.open === "start"
                            ? { ...editor, start: t, end: editor.end > t ? Math.min(editor.end, Math.min(...others.filter((s) => s.start > t).map((s) => s.start), 24 * 60)) : t + 60, open: "end" }
                            : { ...editor, end: t, open: null },
                        )
                      }
                      className={cn("flex h-[34px] w-full items-center justify-between rounded-lg px-2.5 text-sm", used ? "text-faint" : "hover:bg-mist", selected && "bg-mist font-medium")}
                    >
                      {formatTime(t)}
                      {used ? <span className="text-[10px]">In use</span> : selected ? <Check className="size-3" strokeWidth={1.5} /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            {editor.open === "start" && <p className="mt-1.5 border-t border-line px-1.5 pt-2 pb-1 text-[11px] leading-snug text-subtle">Times already in your hours are greyed out.</p>}
          </div>
        </>
      )}
    </div>
  );
}

function CopyPopover({
  from,
  week,
  onClose,
  onCopy,
}: {
  from: DayKey;
  week: Availability["week"];
  onClose: () => void;
  onCopy: (targets: DayKey[]) => void;
}) {
  const source = week[from].slots;
  const others = DAYS.filter((d) => d !== from);
  const same = others.filter((d) => week[d].on && sameSlots(week[d].slots, source));
  const [picked, setPicked] = useState<DayKey[]>(others.filter((d) => week[d].on && !same.includes(d) && d !== "Saturday" && d !== "Sunday"));
  const label = picked.length === 0 ? "Copy" : picked.length === 1 ? `Copy to ${picked[0]}` : `Copy to ${picked.length} days`;
  return (
    <>
      <button type="button" aria-label="Close copy menu" className="fixed inset-0 z-10 cursor-default" onClick={onClose} />
      <div role="dialog" aria-label={`Copy ${from}’s hours`} className="absolute top-12 right-0 z-20 w-[294px] rounded-2xl border border-line bg-white p-4 shadow-pop">
        <h3 className="text-[15px] font-semibold">Copy {from}’s hours to</h3>
        <p className="mt-2.5 text-[13px] text-ink-soft">{source.map(formatRange).join(", ")}</p>
        {same.length > 0 && (
          <p className="mt-2.5 rounded-lg bg-mist px-2.5 py-2 text-[13px] leading-snug">
            {same.map((d) => d.slice(0, 3)).join(", ").replace(/, ([^,]*)$/, " and $1")} already {same.length === 1 ? "has" : "have"} these hours — nothing to copy there.
          </p>
        )}
        <div className="mt-2">
          {others.map((d) => {
            const isSame = same.includes(d);
            return (
              <label key={d} className={cn("flex h-[38px] cursor-pointer items-center gap-2.5 text-sm", isSame && "cursor-default text-subtle")}>
                <input
                  type="checkbox"
                  disabled={isSame}
                  checked={isSame || picked.includes(d)}
                  onChange={(e) => setPicked((p) => (e.target.checked ? [...p, d] : p.filter((x) => x !== d)))}
                  className="size-[18px] rounded accent-ink"
                />
                <span className="flex-1">{d}</span>
                {isSame ? <span className="text-[11px]">Same hours</span> : !week[d].on ? <span className="text-[11px] text-subtle">Turns it on</span> : null}
              </label>
            );
          })}
        </div>
        <p className="mt-1.5 text-[11px] text-subtle">Replaces the hours on the days you pick.</p>
        <div className="mt-3 flex justify-end gap-2.5">
          <button type="button" onClick={onClose} className={cn(outlineBtn, "h-9 text-sm font-semibold")}>
            Cancel
          </button>
          <button type="button" disabled={picked.length === 0} onClick={() => onCopy(picked)} className={cn(inkBtn, "h-9 text-sm font-semibold", picked.length === 0 && "bg-disabled text-disabled-foreground hover:bg-disabled")}>
            {label}
          </button>
        </div>
      </div>
    </>
  );
}

function AddUnavailable({
  existing,
  booked,
  onClose,
  onAdd,
}: {
  existing: Unavailable[];
  booked: { name: string; date: string; time: string; kind: string }[];
  onClose: () => void;
  onAdd: (u: Unavailable) => void;
}) {
  const [month, setMonth] = useState({ y: 2026, m: 9 });
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const blocked = (d: string) => d <= TODAY || existing.some((u) => d >= u.from && d <= u.to);
  const first = new Date(month.y, month.m, 1);
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(month.y, month.m + 1, 0).getDate();
  const end = to ?? from;
  const days = from && end ? Math.round((parse(end).getTime() - parse(from).getTime()) / 86400000) + 1 : 0;
  const clashes = from && end ? booked.filter((b) => b.date >= from && b.date <= end) : [];
  const inMonth = existing.filter((u) => u.from.slice(0, 7) === iso(month.y, month.m, 1).slice(0, 7));

  const pick = (d: string) => {
    if (!from || to || d < from) {
      setFrom(d);
      setTo(null);
      return;
    }
    // A range can't run across days that are already unavailable.
    if (existing.some((u) => u.from > from && u.from <= d)) {
      setFrom(d);
      return;
    }
    setTo(d);
  };
  const shift = (by: number) => setMonth(({ y, m }) => ({ y: y + Math.floor((m + by) / 12), m: (m + by + 12) % 12 }));

  return (
    <Modal label="Add unavailable days" onClose={onClose} className="max-w-[590px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-medium">Add unavailable days</h2>
          <p className="mt-2 text-sm text-ink-soft">Pick the days you’re not available. No one can book you on these days.</p>
        </div>
        <button type="button" aria-label="Close" onClick={onClose}>
          <X className="size-5" strokeWidth={1.5} />
        </button>
      </div>
      <div className="mt-4 rounded-xl border border-line p-4">
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Previous month" disabled={month.y === 2026 && month.m === 9} onClick={() => shift(-1)} className="flex size-7 items-center justify-center disabled:opacity-30">
            <ChevronLeft className="size-4" strokeWidth={1.5} />
          </button>
          <p className="text-[15px] font-medium">
            {MONTHS[month.m]} {month.y}
          </p>
          <button type="button" aria-label="Next month" onClick={() => shift(1)} className="flex size-7 items-center justify-center">
            <ChevronRight className="size-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-7 text-center text-[11px] text-subtle">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
            <span key={d} className="py-1.5">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1.5">
          {Array.from({ length: lead }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {Array.from({ length: count }, (_, i) => {
            const d = iso(month.y, month.m, i + 1);
            const off = blocked(d);
            const edge = d === from || d === to;
            const mid = from && to && d > from && d < to;
            return (
              <button
                key={d}
                type="button"
                disabled={off}
                aria-label={pretty(d)}
                aria-pressed={edge || !!mid}
                onClick={() => pick(d)}
                className={cn(
                  "h-[38px] text-sm",
                  off ? "text-faint" : edge ? "bg-ink font-semibold text-white" : mid ? "bg-disabled" : "rounded-lg hover:bg-mist",
                  d === from && "rounded-l-lg",
                  (d === to || (d === from && !to)) && "rounded-r-lg",
                )}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        {inMonth.map((u) => (
          <p key={u.id} className="mt-3 text-[11px] text-subtle">
            {SHORT_MONTHS[parse(u.from).getMonth()]} {parse(u.from).getDate()}–{parse(u.to).getDate()} is already unavailable{u.note ? ` (${u.note})` : ""}
          </p>
        ))}
      </div>
      {from && end && (
        <p className="mt-5 flex items-center gap-2.5 rounded-lg bg-sand px-3.5 py-2.5 text-sm font-medium">
          <CalendarDays className="size-3.5" strokeWidth={1.5} />
          {from === end ? pretty(from) : `${pretty(from)} – ${pretty(end)}`} · {days} {days === 1 ? "day" : "days"} unavailable
        </p>
      )}
      <label htmlFor="unavailable-note" className="mt-5 block text-[13px] font-medium">
        Note for yourself (optional)
      </label>
      <input id="unavailable-note" value={note} maxLength={40} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Goa shoot" className="mt-2 h-[42px] w-full rounded-lg border border-line px-3.5 text-[15px] outline-hidden placeholder:text-faint focus:border-ink" />
      {clashes.length > 0 && (
        <div className="mt-5 rounded-xl bg-warn-soft p-4 text-warn">
          <p className="flex items-center gap-2.5 text-sm font-semibold">
            <TriangleAlert className="size-3.5" strokeWidth={1.5} /> {clashes.length} booked {clashes.length === 1 ? "call falls" : "calls fall"} on these days
          </p>
          <ul className="mt-2.5 space-y-2">
            {clashes.map((c) => (
              <li key={c.name} className="text-[13px] text-ink-soft">
                <span className="mr-2 text-sm font-semibold text-ink">{c.name}</span>
                {pretty(c.date)} · {c.time} · {c.kind}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-normal">These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</p>
        </div>
      )}
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" onClick={onClose} className={cn(outlineBtn, "h-11 px-5 font-semibold")}>
          Cancel
        </button>
        <button
          type="button"
          disabled={!from}
          onClick={() => from && end && onAdd({ id: `${from}-${end}`, from, to: end, note: note.trim() })}
          className={cn(inkBtn, "h-11 px-5 font-semibold", !from && "bg-disabled text-disabled-foreground hover:bg-disabled")}
        >
          Add unavailable days
        </button>
      </div>
    </Modal>
  );
}
