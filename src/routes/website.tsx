import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, ChevronDown, CreditCard, Image as ImageIcon, Link2, Pin, Send } from "lucide-react";
import type { CSSProperties } from "react";
import avatar from "@/assets/creator-avatar.jpg.asset.json";
import cover from "@/assets/creator-cover.jpg.asset.json";
import { setDemo, useDemo } from "@/lib/demo-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/website")({
  head: () => ({
    meta: [
      { title: "Here's your website — Creators.app" },
      { name: "description", content: "Preview your creator website and pick its colour and font." },
      { property: "og:title", content: "Here's your website — Creators.app" },
      { property: "og:description", content: "Preview your creator website and pick its colour and font." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Website,
});

const COLORS = [
  { id: "purple", label: "Purple", value: "oklch(0.515 0.278 279.8)" },
  { id: "charcoal", label: "Charcoal", value: "oklch(0 0 0)" },
  { id: "orange", label: "Orange", value: "oklch(0.668 0.224 37)" },
  { id: "red", label: "Red", value: "oklch(0.601 0.226 28.9)" },
];
const FONTS = ["Geist", "Figtree", "DM Sans", "Urbanist"];

function Tile({ dark, children, className }: { dark?: boolean; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-center", dark ? "bg-tile-dark text-white" : "bg-tile text-ink-soft", className)}>
      {children ?? <ImageIcon className="size-2.5" strokeWidth={1.5} />}
    </div>
  );
}

function Website() {
  const { accent, font, profile } = useDemo();
  const color = COLORS.find((c) => c.id === accent) ?? COLORS[0]!;
  const siteStyle = { "--site-accent": color.value, fontFamily: `"${font}", sans-serif` } as CSSProperties;
  const accentBtn = "flex items-center justify-center rounded-[3px] bg-site-accent font-semibold text-white";

  return (
    <div className="min-h-screen bg-white font-inter text-text">
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-12">
        <h1 className="text-center text-[32px] leading-tight font-semibold">Here's your website</h1>
        <p className="mt-2 text-center text-base text-subtle">Preview and customize the look — you can always change this later.</p>

        <div className="mt-10 grid gap-6 xl:grid-cols-[minmax(0,1fr)_510px]">
          {/* Browser preview */}
          <div className="overflow-hidden rounded-2xl border border-line shadow-sm">
            <div className="flex h-11 items-center gap-2 bg-sand px-4">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2 rounded-full bg-tile" />
              ))}
              <span className="ml-2 rounded-full bg-white px-3 py-1 text-xs text-subtle">creators.app/{profile.username}</span>
            </div>
            <div className="overflow-x-auto">
              <div className="min-w-[760px] text-ink" style={siteStyle}>
                <div className="flex h-10 items-center gap-4 border-b border-line px-5 text-[9px] font-medium">
                  <span className="border-b border-ink pb-0.5">Home</span>
                  <span className="text-subtle">Exclusive</span>
                  <span className="ml-auto">Log In</span>
                  <span className={cn(accentBtn, "h-[26px] px-3.5")}>Join</span>
                  <Send className="size-2.5 text-subtle" strokeWidth={1.5} />
                </div>
                <div className="grid grid-cols-[210px_minmax(0,1fr)_165px] gap-3 px-11 py-7">
                  <div>
                    <div className="rounded-xl bg-sand pb-0">
                      <img src={cover.url} alt="Yoga pose at sunset" className="aspect-[358/320] w-full rounded-xl object-cover" />
                      <img src={avatar.url} alt="Maya Chen" className="relative mx-auto -mt-7 size-14 rounded-full border-2 border-site-accent object-cover" />
                      <p className="mt-1.5 flex items-center justify-center gap-1 text-xs font-semibold">
                        Maya Chen <BadgeCheck className="size-2.5 text-subtle" strokeWidth={1.5} />
                      </p>
                      <p className="mx-auto mt-3 max-w-[180px] text-center text-[7px] leading-[1.45] text-subtle">
                        Yoga teacher &amp; wellness coach · slow living advocate. Sharing what's helping me build a life that feels good, one mindful step at a time{" "}
                        <span className="font-semibold text-site-accent">see more</span>
                      </p>
                      <div className="mt-2 grid grid-cols-2 gap-1.5 px-3">
                        <span className={cn(accentBtn, "h-[26px] text-[8px]")}>Send Enquiry</span>
                        <span className="flex h-[26px] items-center justify-center gap-1 rounded-[3px] border border-line bg-white text-[8px] font-semibold">
                          Connect <ChevronDown className="size-2.5" strokeWidth={1.5} />
                        </span>
                      </div>
                    </div>
                    <div className="mt-3.5 overflow-hidden rounded-lg bg-sand p-2">
                      <p className="text-[9px] font-semibold">Highlights</p>
                      <div className="mt-2.5 flex gap-1.5">
                        {["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"].map((h) => (
                          <div key={h} className="shrink-0 text-center">
                            <div className="size-[30px] rounded-full bg-checker" />
                            <p className="mt-1 text-[5px] text-subtle">{h}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="text-[8px]">
                    <div className="flex gap-1.5 text-[7px] font-medium">
                      <span className="rounded-full bg-ink-soft px-2.5 py-1.5 text-white">All</span>
                      <span className="rounded-full border border-line px-2.5 py-1.5">Members Only</span>
                      <span className="rounded-full border border-line px-2.5 py-1.5">Public</span>
                    </div>
                    <p className="mt-2.5 font-semibold">Recent</p>
                    <p className="mt-3 flex items-center gap-1 text-[6px] text-subtle">
                      <Pin className="size-2" strokeWidth={1.5} />
                      <span className="font-medium text-ink">Pinned</span> 1h ago
                    </p>
                    <div className="mt-1.5 grid aspect-[418/258] grid-cols-[58%_1fr_1fr] grid-rows-2 gap-px overflow-hidden rounded-md">
                      <Tile className="row-span-2" />
                      <Tile />
                      <Tile />
                      <Tile />
                      <Tile dark>
                        <span className="text-[11px] font-medium">+3</span>
                      </Tile>
                    </div>
                    <p className="mt-2 border-b border-line pb-2.5 font-medium">Sunday market haul + what's in my studio bag this week</p>
                    <p className="mt-2.5 text-[6px] text-subtle">2h ago</p>
                    <p className="mt-2 leading-[1.4] font-medium">
                      Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students' bodies, rest is a practice not a reward, and the…
                    </p>
                    <p className="mt-1 border-b border-line pb-2.5 text-[6px] font-semibold">see more</p>
                    <p className="mt-2.5 text-[6px] text-subtle">5h ago</p>
                    <div className="mt-1.5 grid aspect-[418/258] grid-cols-[58%_1fr] grid-rows-2 gap-px overflow-hidden rounded-md">
                      <Tile className="row-span-2" />
                      <Tile />
                      <Tile />
                    </div>
                    <p className="mt-2 border-b border-line pb-2.5 font-medium">Studio shoot</p>
                    <p className="mt-2.5 text-[6px] text-subtle">18h ago</p>
                  </div>

                  <div>
                    <div className="relative flex aspect-[228/212] flex-col overflow-hidden rounded-xl bg-site-accent p-2.5 text-white">
                      <div className="absolute inset-0 bg-linear-to-b from-transparent to-ink/70" />
                      <div className="absolute -top-8 -right-6 size-28 rounded-full bg-white/10" />
                      <span className="relative flex w-fit items-center gap-1 rounded-[3px] bg-white/15 px-1.5 py-0.5 text-[5px] font-semibold">
                        <span className="size-1 rounded-full bg-live" /> UPCOMING EVENT
                      </span>
                      <p className="relative mt-auto text-[10px] leading-tight font-semibold">Live Q&amp;A: Building a Slow Morning Routine</p>
                      <p className="relative mt-1 text-[5px] opacity-80">Sun, Aug 24 · 7:00 PM</p>
                      <span className="relative mt-1 w-fit rounded-[3px] bg-white px-2 py-1 text-[6px] font-semibold text-ink">Set Reminder</span>
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                      <p className="text-[9px] font-semibold">Subscriptions</p>
                      <p className="text-[6px] font-semibold">View all ›</p>
                    </div>
                    {[
                      { name: "Community", price: "₹199", note: "Community posts & Lives" },
                      { name: "Inner Circle", price: "₹599", note: "Everything + 1:1 access" },
                    ].map((plan) => (
                      <div key={plan.name} className="mt-2 rounded-md border border-line bg-sand p-2.5">
                        <p className="text-[8px] font-semibold">{plan.name}</p>
                        <p className="text-xs font-semibold">
                          {plan.price} <span className="text-[6px] font-normal text-subtle">/mo</span>
                        </p>
                        <p className="mt-1 text-[6px] text-subtle">{plan.note}</p>
                        <span className={cn(accentBtn, "mt-1.5 h-[26px] text-[8px]")}>Subscribe</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-line p-7 pb-16 shadow-xs">
              <h2 className="text-xl font-semibold">Make it yours</h2>
              <p className="mt-6 text-sm text-subtle">Pick a look for your site. You can change this anytime.</p>
              <p className="mt-6 text-sm text-subtle">Color</p>
              <div className="mt-6 flex gap-5" role="radiogroup" aria-label="Color">
                {COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={accent === c.id}
                    onClick={() => setDemo({ accent: c.id })}
                    className="flex flex-col items-center gap-2 text-xs text-subtle"
                  >
                    <span className={cn("flex size-12 items-center justify-center rounded-full border-2", accent === c.id ? "border-ink" : "border-transparent")}>
                      <span className="size-9 rounded-full" style={{ backgroundColor: c.value }} />
                    </span>
                    {c.label}
                  </button>
                ))}
              </div>
              <p className="mt-6 text-sm text-subtle">Font</p>
              <div className="mt-6 space-y-2.5" role="radiogroup" aria-label="Font">
                {FONTS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={font === f}
                    onClick={() => setDemo({ font: f })}
                    style={{ fontFamily: `"${f}", sans-serif` }}
                    className={cn("flex h-[46px] w-full items-center gap-3 rounded-lg bg-sand px-4 text-sm text-text", font === f ? "border-2 border-ink" : "border border-line")}
                  >
                    <span className="text-lg">Aa</span>
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <ul className="space-y-6 rounded-2xl border border-line p-7 text-base text-subtle shadow-xs">
              <li className="flex items-center gap-3.5">
                <ImageIcon className="size-4 shrink-0 text-text" strokeWidth={1.5} /> Post exclusive content for your subscribers
              </li>
              <li className="flex items-center gap-3.5">
                <CreditCard className="size-4 shrink-0 text-text" strokeWidth={1.5} /> Sell memberships &amp; one-off unlocks
              </li>
              <li className="flex items-center gap-3.5">
                <Link2 className="size-4 shrink-0 text-text" strokeWidth={1.5} /> Replace every other bio link with this one
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link to="/dashboard" className="flex h-16 items-center rounded-lg bg-brand px-5 text-[17px] font-medium text-white hover:bg-brand/90">
            Complete Building the Website
          </Link>
          <Link to="/dashboard" className="flex h-16 items-center rounded-lg border border-line bg-paper px-9 text-[17px] text-text hover:bg-sand">
            Skip to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
