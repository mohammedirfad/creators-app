import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Ellipsis,
  Handshake,
  Link2,
  Phone,
  Radio,
  Sparkles,
  TrendingUp,
  Video,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import { inkBtn, Modal, outlineBtn, Shell } from "@/components/dashboard/Shell";
import { rupee, setDemo, showToast, useDemo, type CallRequest, type CallState, type Upcoming } from "@/lib/demo-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bookings/")({
  head: () => ({
    meta: [
      { title: "Bookings — Creators.app" },
      { name: "description", content: "Manage 1:1 call requests from fans and brands, and your upcoming calls." },
      { property: "og:title", content: "Bookings — Creators.app" },
      { property: "og:description", content: "Manage 1:1 call requests from fans and brands, and your upcoming calls." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Bookings,
});

function Bookings() {
  const { setupDone } = useDemo();
  return <Shell>{setupDone ? <BookingList /> : <Intro />}</Shell>;
}

function Intro() {
  return (
    <>
      <h1 className="text-[28px] font-semibold">Bookings</h1>
      <p className="mt-2 text-[15px] text-ink-soft">Get booked for 1:1 calls by fans and brands.</p>
      <section className="relative mt-5 overflow-hidden rounded-[28px] bg-ink px-6 py-12 text-white sm:px-[60px] sm:py-[58px]">
        <div className="pointer-events-none absolute top-1/2 right-[200px] hidden xl:block" aria-hidden="true">
          {[190, 320, 450, 600].map((d) => (
            <span key={d} className="absolute rounded-full border border-white/10" style={{ width: d, height: d, left: -d / 2, top: -d / 2 }} />
          ))}
        </div>
        <div className="relative max-w-[560px]">
          <p className="text-[13px] font-medium tracking-[0.18em] text-white/80">BOOKINGS · 1:1 CALLS</p>
          <h2 className="mt-5 text-3xl leading-[1.2] font-semibold sm:text-[40px]">Get paid for your time, and let brands come to you</h2>
          <p className="mt-6 text-[17px] leading-[1.55] text-white/85">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.
          </p>
          <Link to="/bookings/availability" className="mt-5 inline-flex h-[50px] items-center gap-3 rounded-xl bg-white px-6 text-base font-semibold text-ink hover:bg-mist">
            Set up bookings <ArrowUpRight className="size-4" strokeWidth={1.75} />
          </Link>
          <p className="mt-7 text-[13px] text-white/60">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>
        <div className="absolute top-[130px] right-[120px] hidden w-[272px] xl:block" aria-hidden="true">
          <div className="rotate-2 rounded-xl bg-white p-3.5 text-ink shadow-pop">
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2.5">
              <span className="flex size-6 items-center justify-center rounded-full bg-mist text-[9px] font-semibold">P</span>
              <span>
                <span className="block text-sm font-semibold">Priya Sharma</span>
                <span className="block text-[11px] text-subtle">Video · 30 min · Thu 4:00 PM</span>
              </span>
              <span className="text-sm font-semibold">₹1,500</span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-sm font-semibold">
              <span className="flex h-9 items-center justify-center rounded-lg border border-line">Decline</span>
              <span className="flex h-9 items-center justify-center rounded-lg bg-ink text-white">Accept</span>
            </div>
          </div>
          <span className="mt-5 ml-auto flex w-fit items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-ink">
            <Handshake className="size-3" strokeWidth={1.5} /> Nike wants a collab call
          </span>
        </div>
      </section>

      <section className="mt-5 rounded-[20px] border border-line">
        <div className="flex items-center justify-between gap-4 border-b border-line px-7 py-5">
          <p className="text-[13px] font-medium tracking-[0.16em] text-ink-soft">GET STARTED · 2 STEPS + 2 s OPTIONAL</p>
          <p className="flex items-center gap-2.5 text-[13px] text-ink-soft">
            <span className="h-1 w-7 rounded-full bg-disabled" />
            <span className="h-1 w-7 rounded-full bg-disabled" />0 of 2 done
          </p>
        </div>
        <div className="grid md:grid-cols-2">
          <div className="p-7">
            <span className="flex size-8 items-center justify-center rounded-lg bg-mist text-sm font-medium">1</span>
            <h3 className="mt-4 text-lg font-semibold">Set your hours &amp; prices</h3>
            <p className="mt-2.5 text-[15px] text-ink-soft">Pick when people can book you and what each call costs — all on one page.</p>
            <Link to="/bookings/availability" className={cn(inkBtn, "mt-6 h-9 px-3.5 text-sm font-semibold")}>
              <CalendarDays className="size-3.5" strokeWidth={1.5} /> Set hours &amp; prices
            </Link>
          </div>
          <div className="border-t border-line p-7 md:border-t-0 md:border-l">
            <span className="flex size-8 items-center justify-center rounded-lg bg-mist text-sm font-medium">2</span>
            <h3 className="mt-4 flex flex-wrap items-center gap-2.5 text-lg font-semibold">
              Let AI take brand calls <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium">Optional</span>
            </h3>
            <p className="mt-2.5 text-[15px] leading-[1.5] text-ink-soft">Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
          </div>
        </div>
      </section>
    </>
  );
}

const STATS = ["Total live streams", "Total video calls", "Total audio calls", "Total bookings"];
const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];

function KindIcon({ kind, className }: { kind: "Video" | "Voice"; className?: string }) {
  const Icon = kind === "Video" ? Video : Phone;
  return <Icon className={cn("size-3.5 shrink-0", className)} strokeWidth={1.5} />;
}

function Initial({ name, className }: { name: string; className?: string }) {
  return <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full bg-mist text-xs font-medium", className)}>{name.charAt(0)}</span>;
}

function BookingList() {
  const { requests, upcoming, callState } = useDemo();
  const [detail, setDetail] = useState<string | null>(null);
  const [declining, setDeclining] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [cancelAll, setCancelAll] = useState(false);
  const detailReq = requests.find((r) => r.id === detail);
  const decliningReq = requests.find((r) => r.id === declining);
  const today = upcoming.find((u) => u.today);

  const accept = (r: CallRequest) => {
    const call: Upcoming = { id: r.id, name: r.name, dow: r.dow, day: r.day, time: r.time, kind: r.kind, minutes: r.minutes, price: r.price };
    setDemo((s) => ({
      requests: s.requests.filter((x) => x.id !== r.id),
      upcoming: [...s.upcoming, call].sort((a, b) => a.day - b.day),
    }));
    setDetail(null);
    showToast(`Request accepted · ${r.name.split(" ")[0]} is booked for ${r.short}`);
  };

  const decline = (r: CallRequest) => {
    const before = requests;
    setDemo((s) => ({ requests: s.requests.filter((x) => x.id !== r.id) }));
    setDeclining(null);
    setDetail(null);
    showToast(`Request declined · ${r.name.split(" ")[0]} is refunded ${rupee(r.price)}`, () => setDemo({ requests: before }));
  };

  const cancelCall = (u: Upcoming) => {
    const before = upcoming;
    setDemo((s) => ({ upcoming: s.upcoming.filter((x) => x.id !== u.id) }));
    setMenu(null);
    showToast(`Call cancelled · ${u.name.split(" ")[0]} is refunded ${rupee(u.price)}`, () => setDemo({ upcoming: before }));
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold">Bookings</h1>
          <p className="mt-2 text-[15px] text-ink-soft">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <Link to="/bookings/availability" className={cn(outlineBtn, "h-11 rounded-xl font-semibold")}>
          <CalendarDays className="size-4" strokeWidth={1.5} /> Manage availability &amp; Pricing
        </Link>
      </div>

      <div className="mt-8 grid gap-6 border-b border-line pb-6 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((label) => (
          <div key={label} className="rounded-lg border border-line p-3">
            <div className="rounded-sm bg-lofi-nav px-2 py-2">
              <p className="flex items-center gap-1.5 text-base text-subtle">
                <span className="flex size-5 items-center justify-center rounded-sm bg-brand/10 text-brand">
                  <Radio className="size-3" strokeWidth={1.5} />
                </span>
                {label}
              </p>
              <p className="mt-1 pl-7 text-xl font-medium">1,000</p>
            </div>
            <p className="mt-6 mb-2 flex items-center gap-2 text-[17px] text-faint">
              <TrendingUp className="size-4 text-success" strokeWidth={1.5} />
              <span className="text-success">+12</span> from last week
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_358px]">
        <div className="min-w-0">
          <div className="flex justify-end">
            <Link to="/bookings/history" className="flex items-center gap-1.5 text-[15px] hover:underline">
              Past calls <ChevronRight className="size-4" strokeWidth={1.5} />
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2.5 text-xs font-medium tracking-[0.08em] text-ink-soft">
              NEEDS YOUR RESPONSE <span className="rounded-full bg-mist px-2 py-0.5 text-xs text-ink">{requests.length}</span>
            </h2>
            <p className="text-[13px] text-subtle">Unanswered requests expire after 48h, or 2h before the call</p>
          </div>
          {requests.length === 0 && (
            <p className="mt-4 rounded-[20px] border border-line px-6 py-8 text-center text-[15px] text-subtle">You’re all caught up — no requests waiting.</p>
          )}
          {requests.map((r) => (
            <article key={r.id} className={cn("mt-3.5 rounded-[20px] border px-5 py-5 sm:px-[22px]", detail === r.id ? "border-2 border-ink" : "border-line")}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="flex items-center gap-2.5">
                      <Initial name={r.name} />
                      <span className="text-[17px] font-medium">{r.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs">
                      <KindIcon kind={r.kind} /> {r.kind} · {r.minutes} min
                    </span>
                  </div>
                  <p className="mt-1.5 pl-[34px] text-sm text-subtle">
                    {r.handle} · {r.history}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[17px] font-semibold">{rupee(r.price)}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-warn-soft px-2.5 py-1 text-xs font-medium text-warn">
                    <Clock className="size-3" strokeWidth={1.5} /> Respond in {r.respondIn}
                  </p>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-2 text-[15px]">
                <CalendarDays className="size-3.5 text-subtle" strokeWidth={1.5} /> {r.when}
              </p>
              {r.note && (
                <p className="mt-3 inline-flex items-center gap-2 rounded-md bg-mist px-2.5 py-1 text-xs">
                  <Clock className="size-3 shrink-0" strokeWidth={1.5} /> {r.note}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setDetail(r.id)} className="flex items-center gap-2 text-[15px] hover:underline">
                  View details <ChevronRight className="size-4" strokeWidth={1.5} />
                </button>
                <div className="flex gap-2.5">
                  <button type="button" onClick={() => setDeclining(r.id)} className={outlineBtn} aria-label={`Decline ${r.name}`}>
                    Decline
                  </button>
                  <button type="button" onClick={() => accept(r)} className={inkBtn} aria-label={`Accept ${r.name}`}>
                    Accept
                  </button>
                </div>
              </div>
            </article>
          ))}

          <h2 className="mt-8 flex items-center gap-2.5 text-xs font-medium tracking-[0.08em] text-ink-soft">
            UPCOMING <span className="rounded-full bg-mist px-2 py-0.5 text-xs text-ink">{upcoming.length}</span>
          </h2>
          {upcoming.length === 0 ? (
            <p className="mt-4 rounded-[20px] border border-line px-6 py-8 text-center text-[15px] text-subtle">No upcoming calls.</p>
          ) : (
            <ul className="mt-3.5 divide-y divide-line rounded-[20px] border border-line">
              {upcoming.map((u) => (
                <li key={u.id} className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-[22px]">
                  <span className={cn("flex size-[58px] flex-col items-center justify-center rounded-xl", u.today ? "bg-ink text-white" : "bg-mist")}>
                    <span className={cn("text-[10px] tracking-wide", !u.today && "text-subtle")}>{u.dow}</span>
                    <span className="text-xl font-medium">{u.day}</span>
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-2.5 text-[15px] font-medium">
                      <Initial name={u.name} /> {u.name}
                    </p>
                    <p className="mt-1 flex items-center gap-2 pl-[34px] text-sm text-subtle">
                      <KindIcon kind={u.kind} />
                      <span className="truncate">
                        {u.time} · {u.kind} · {u.minutes} min · {rupee(u.price)}
                      </span>
                    </p>
                  </div>
                  <div className="col-span-3 flex items-center justify-end gap-3 sm:col-span-1">
                    {u.today ? (
                      <TodayActions state={callState} />
                    ) : (
                      <button type="button" onClick={() => showToast(`${u.name} · ${u.dow} ${u.day} · ${u.time}`)} className={outlineBtn}>
                        Details
                      </button>
                    )}
                    <button type="button" aria-label={`More options for ${u.name}`} aria-expanded={menu === u.id} onClick={() => setMenu(menu === u.id ? null : u.id)} className="flex size-9 items-center justify-center rounded-lg hover:bg-mist">
                      <Ellipsis className="size-4" strokeWidth={1.5} />
                    </button>
                  </div>
                  {menu === u.id && (
                    <>
                      <button type="button" aria-label="Close menu" className="fixed inset-0 z-10 cursor-default" onClick={() => setMenu(null)} />
                      <div className="absolute top-[70px] right-5 z-20 w-56 rounded-xl border border-line bg-white p-1.5 text-sm shadow-pop">
                        {u.today && (
                          <>
                            <p className="px-3 pt-1.5 pb-1 text-xs text-subtle">Preview this call as</p>
                            {(
                              [
                                ["later", "Starts in 2h 15m"],
                                ["soon", "Starts in 8 min"],
                                ["live", "Live now"],
                              ] as [CallState, string][]
                            ).map(([value, label]) => (
                              <button
                                key={value}
                                type="button"
                                onClick={() => {
                                  setDemo({ callState: value });
                                  setMenu(null);
                                }}
                                className="flex h-9 w-full items-center justify-between rounded-lg px-3 hover:bg-mist"
                              >
                                {label}
                                {callState === value && <Check className="size-3.5" strokeWidth={1.5} />}
                              </button>
                            ))}
                            <div className="my-1 border-t border-line" />
                          </>
                        )}
                        <button type="button" onClick={() => cancelCall(u)} className="flex h-9 w-full items-center rounded-lg px-3 text-danger hover:bg-live-soft">
                          Cancel this call
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}

          {upcoming.length > 0 && (
            <div className="mt-12 flex justify-center">
              <button type="button" onClick={() => setCancelAll(true)} className="h-[50px] rounded-xl bg-live px-6 text-sm font-medium text-white hover:bg-live/90">
                Cancel all upcoming calls
              </button>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          {today && <NextCall state={callState} />}
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-line px-5 py-3.5">
            <Sparkles className="size-4" strokeWidth={1.5} />
            <p className="text-sm leading-snug font-medium">Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            <button type="button" onClick={() => showToast("Brand calls aren't part of this prototype yet")} className="flex items-center gap-1.5 text-sm font-medium hover:underline">
              View all <ChevronRight className="size-4" strokeWidth={1.5} />
            </button>
          </div>
          <BookingLink />
        </aside>
      </div>

      {detailReq && <DetailPanel r={detailReq} onClose={() => setDetail(null)} onAccept={() => accept(detailReq)} onDecline={() => setDeclining(detailReq.id)} />}
      {decliningReq && <DeclineModal r={decliningReq} onClose={() => setDeclining(null)} onDecline={() => decline(decliningReq)} />}
      {cancelAll && (
        <Modal label="Cancel all upcoming calls" onClose={() => setCancelAll(false)} className="max-w-[464px]">
          <h2 className="text-lg font-semibold">Cancel all upcoming calls?</h2>
          <p className="mt-3 text-[15px] leading-normal text-ink-soft">
            All {upcoming.length} upcoming calls will be cancelled and everyone gets a full refund with your booking link to pick another time.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setCancelAll(false)} className={cn(outlineBtn, "h-11 font-semibold")}>
              Keep calls
            </button>
            <button
              type="button"
              onClick={() => {
                const before = upcoming;
                setDemo({ upcoming: [] });
                setCancelAll(false);
                showToast(`${before.length} calls cancelled · Everyone is refunded`, () => setDemo({ upcoming: before }));
              }}
              className="h-11 rounded-lg bg-live text-[15px] font-semibold text-white hover:bg-live/90"
            >
              Cancel all calls
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

function TodayActions({ state }: { state: CallState }) {
  if (state === "live")
    return (
      <>
        <span className="flex items-center gap-1.5 rounded-full bg-live-soft px-2.5 py-1.5 text-xs font-medium text-live">
          <span className="size-1.5 rounded-full bg-live" /> Live
        </span>
        <button type="button" onClick={() => showToast("Joining your call with Kabir…")} className="flex h-9 items-center gap-2 rounded-lg bg-live px-4 text-sm font-semibold text-white hover:bg-live/90">
          <Video className="size-4" strokeWidth={1.5} /> Join now
        </button>
      </>
    );
  if (state === "soon")
    return (
      <>
        <span className="flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1.5 text-xs font-medium text-success">
          <Clock className="size-3" strokeWidth={1.5} /> Starts in 8 min
        </span>
        <button type="button" onClick={() => showToast("Opening the lobby…")} className={cn(inkBtn, "h-9 text-sm font-semibold")}>
          <Video className="size-4" strokeWidth={1.5} /> Join
        </button>
      </>
    );
  return (
    <span className="flex items-center gap-2 text-[13px] font-medium">
      <Clock className="size-3" strokeWidth={1.5} /> Starts in 2h 15m
    </span>
  );
}

function NextCall({ state }: { state: CallState }) {
  const live = state === "live";
  return (
    <div className="rounded-2xl bg-ink p-5 text-white">
      <div className="flex items-center justify-between text-[13px]">
        <span className="rounded-full bg-ink-soft px-2.5 py-1 text-xs">{live ? "Live now" : "Next call"}</span>
        {live ? "Started 2 min ago" : state === "soon" ? "in 8 min" : "in 2h 15m"}
      </div>
      <div className="mt-3.5 flex items-center gap-3.5">
        <span className="flex size-[42px] items-center justify-center rounded-full bg-ink-soft text-[15px] font-medium">K</span>
        <span>
          <span className="block text-[17px] font-medium">Kabir Singh</span>
          <span className="block text-[13px] text-white/75">Today · 4:00 PM · Video · 30 min</span>
        </span>
      </div>
      {state === "later" ? (
        <p className="mt-3.5 flex h-[34px] items-center justify-center rounded-lg bg-ink-soft text-sm font-medium text-white/85">Opens at 3:50 PM</p>
      ) : (
        <button
          type="button"
          onClick={() => showToast(live ? "Joining your call with Kabir…" : "Opening the lobby…")}
          className={cn("mt-3.5 h-[34px] w-full rounded-lg text-sm font-semibold", live ? "bg-live text-white hover:bg-live/90" : "bg-white text-ink hover:bg-mist")}
        >
          {live ? "Join now" : "Join call"}
        </button>
      )}
      <p className="mt-5 text-xs text-white/55">
        {live ? "Kabir is waiting for you." : state === "soon" ? "Check your camera and mic in the lobby before Kabir joins." : "You can join 10 minutes before the call."}
      </p>
    </div>
  );
}

function BookingLink() {
  const { profile } = useDemo();
  const link = `creator.link/${profile.username}`;
  return (
    <div className="rounded-2xl border border-line p-5">
      <h3 className="text-[15px] font-semibold">Your booking link</h3>
      <p className="mt-4 text-[13px] leading-[1.45] text-subtle">
        One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and tell us who they are when booking.
      </p>
      <div className="mt-3.5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl bg-mist py-1.5 pr-1.5 pl-3.5">
        <Link2 className="size-3.5 text-subtle" strokeWidth={1.5} />
        <span className="truncate text-sm font-medium">{link}</span>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(`https://${link}`);
            showToast("Booking link copied");
          }}
          className={cn(outlineBtn, "h-9 px-3.5 text-sm font-semibold")}
        >
          Copy
        </button>
      </div>
      <button type="button" onClick={() => showToast("The public booking page isn't part of this prototype yet")} className="mt-4 flex items-center gap-1.5 text-[13px] font-medium hover:underline">
        <ArrowUpRight className="size-3.5" strokeWidth={1.5} /> Preview booking page
      </button>
    </div>
  );
}

function DetailRow({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note?: string }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3.5">
      <span className="flex size-9 items-center justify-center rounded-lg bg-mist">{icon}</span>
      <div>
        <p className="text-[13px] text-subtle">{label}</p>
        <p className="mt-1 text-[15px] font-medium">{value}</p>
        {note && <p className="mt-1.5 text-[13px] leading-normal text-faint">{note}</p>}
      </div>
    </div>
  );
}

function DetailPanel({ r, onClose, onAccept, onDecline }: { r: CallRequest; onClose: () => void; onAccept: () => void; onDecline: () => void }) {
  const first = r.name.split(" ")[0];
  return (
    <div className="fixed inset-0 z-40 bg-ink/25" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside role="dialog" aria-modal="true" aria-label={`Request from ${r.name}`} className="absolute inset-y-0 right-0 flex w-full max-w-[528px] flex-col rounded-l-2xl bg-white p-7 shadow-modal">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-4 border-b border-line pb-5">
          <span className="flex size-14 items-center justify-center rounded-full bg-mist text-xl font-medium">{r.name.charAt(0)}</span>
          <div>
            <h2 className="text-xl font-medium">{r.name}</h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              {r.handle} · {r.fanSince}
            </p>
            <p className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-medium">
              <span className="rounded-full bg-mist px-2.5 py-1">{r.history}</span>
              <span className="flex items-center gap-1.5 rounded-full bg-warn-soft px-2.5 py-1 text-warn">
                <Clock className="size-3" strokeWidth={1.5} /> Respond in {r.respondIn}
              </span>
            </p>
          </div>
          <button type="button" aria-label="Close details" onClick={onClose} className="self-start">
            <X className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto py-5">
          <DetailRow icon={<KindIcon kind={r.kind} className="size-4" />} label="Call" value={`${r.kind} call · ${r.minutes} min`} />
          <DetailRow
            icon={<CalendarDays className="size-4" strokeWidth={1.5} />}
            label="When"
            value={r.whenLong}
            {...(r.note ? { note: "1 other request for this time — the first one you accept gets the slot" } : {})}
          />
          <DetailRow
            icon={<Wallet className="size-4" strokeWidth={1.5} />}
            label="Payment"
            value={`${rupee(r.price)} paid`}
            note={`Held safely until you accept. Refunded to ${first} automatically if you decline.`}
          />
          <div className="rounded-xl bg-mist p-4">
            <p className="text-[13px] font-medium text-ink-soft">Message from {first}</p>
            <p className="mt-2.5 text-[15px] leading-normal">“{r.messageLong}”</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-line pt-4">
          <button type="button" onClick={onDecline} className="h-11 rounded-lg border border-live px-5 text-[15px] font-semibold text-live hover:bg-live-soft">
            Decline
          </button>
          <button type="button" onClick={onAccept} className={cn(inkBtn, "h-11 px-5 font-semibold")}>
            Accept
          </button>
        </div>
      </aside>
    </div>
  );
}

function DeclineModal({ r, onClose, onDecline }: { r: CallRequest; onClose: () => void; onDecline: () => void }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const first = r.name.split(" ")[0];
  return (
    <Modal label={`Decline ${first}’s request`} onClose={onClose} className="max-w-[590px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-medium">Decline {first}’s request?</h2>
          <p className="mt-1.5 text-sm text-ink-soft">
            {r.short} · {r.kind} · {r.minutes} min · {rupee(r.price)}
          </p>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} className="mt-3">
          <X className="size-5" strokeWidth={1.5} />
        </button>
      </div>
      <p className="mt-5 text-sm font-medium">Reason</p>
      <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Reason">
        {REASONS.map((x) => (
          <button
            key={x}
            type="button"
            role="radio"
            aria-checked={reason === x}
            onClick={() => setReason(x)}
            className={cn("h-9 rounded-full px-3.5 text-sm font-medium", reason === x ? "bg-ink text-white" : "border border-line hover:bg-mist")}
          >
            {x}
          </button>
        ))}
      </div>
      <label htmlFor="decline-message" className="mt-5 block text-sm font-medium">
        Message for {first} <span className="font-normal text-subtle">(optional)</span>
      </label>
      <p className="mt-2 text-[13px] text-ink-soft">{first} will see this. A short note on why helps.</p>
      <div className="relative mt-2.5">
        <textarea
          id="decline-message"
          value={message}
          maxLength={300}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
          className="h-24 w-full resize-none rounded-xl border-2 border-ink px-4 py-3 text-[15px] outline-hidden placeholder:text-faint"
        />
        <span className="absolute right-4 bottom-3 text-xs text-subtle">{message.length} / 300</span>
      </div>
      <label className="mt-4 grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] gap-3">
        <input type="checkbox" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} className="mt-0.5 size-[18px] rounded accent-ink" />
        <span>
          <span className="block text-[15px] font-medium">Send my booking link so {first} can pick another time</span>
          <span className="mt-1 block text-[13px] text-ink-soft">They’ll see your open times for the next 30 days.</span>
        </span>
      </label>
      <p className="mt-4 flex items-center gap-2.5 rounded-lg bg-mist px-3.5 py-2.5 text-[13px]">
        <Wallet className="size-3.5 shrink-0" strokeWidth={1.5} /> {first} gets {r.their} {rupee(r.price)} back automatically. The slot opens up for others.
      </p>
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" onClick={onClose} className={cn(outlineBtn, "h-11 px-5 font-semibold")}>
          Cancel
        </button>
        <button type="button" onClick={onDecline} className="h-11 rounded-lg bg-live px-5 text-[15px] font-semibold text-white hover:bg-live/90">
          Decline request
        </button>
      </div>
    </Modal>
  );
}
