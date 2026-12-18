import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Phone, Video } from "lucide-react";
import { Shell } from "@/components/dashboard/Shell";
import { rupee } from "@/lib/demo-store";

export const Route = createFileRoute("/bookings/history")({
  head: () => ({
    meta: [
      { title: "Past calls — Creators.app" },
      { name: "description", content: "Your booking history: every completed, declined and cancelled call." },
      { property: "og:title", content: "Past calls — Creators.app" },
      { property: "og:description", content: "Your booking history: every completed, declined and cancelled call." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: History,
});

const PAST = [
  { name: "Ishaan Verma", dow: "FRI", day: 2, time: "5:00 – 5:30 PM", kind: "Video", minutes: 30, price: 1500, status: "Completed" },
  { name: "Tara Nair", dow: "WED", day: 30, time: "11:00 – 11:15 AM", kind: "Voice", minutes: 15, price: 800, status: "Completed" },
  { name: "Dev Malhotra", dow: "MON", day: 28, time: "3:00 – 3:30 PM", kind: "Video", minutes: 30, price: 1500, status: "Declined · Refunded" },
  { name: "Sana Qureshi", dow: "SAT", day: 26, time: "12:00 – 12:15 PM", kind: "Voice", minutes: 15, price: 800, status: "Completed" },
] as const;

function History() {
  return (
    <Shell>
      <Link to="/bookings" className="flex w-fit items-center gap-2 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="size-3.5" strokeWidth={1.5} /> Bookings
      </Link>
      <h1 className="mt-7 text-[26px] font-semibold">Past calls</h1>
      <p className="mt-2 text-[15px] text-ink-soft">Your booking history.</p>
      <ul className="mt-6 max-w-[776px] divide-y divide-line rounded-[20px] border border-line">
        {PAST.map((c) => (
          <li key={c.name} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-5 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            <span className="flex size-[58px] flex-col items-center justify-center rounded-xl bg-mist">
              <span className="text-[10px] tracking-wide text-subtle">{c.dow}</span>
              <span className="text-xl font-medium">{c.day}</span>
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-medium">{c.name}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-subtle">
                {c.kind === "Video" ? <Video className="size-3.5 shrink-0" strokeWidth={1.5} /> : <Phone className="size-3.5 shrink-0" strokeWidth={1.5} />}
                <span className="truncate">
                  {c.time} · {c.kind} · {c.minutes} min · {rupee(c.price)}
                </span>
              </p>
            </div>
            <span className="col-span-2 w-fit rounded-full bg-mist px-2.5 py-1 text-xs font-medium sm:col-span-1">{c.status}</span>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
