import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/dashboard/Shell";
import { useDemo } from "@/lib/demo-store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Home — Creators.app" },
      { name: "description", content: "Your Creators.app dashboard: what's happening with your page today." },
      { property: "og:title", content: "Home — Creators.app" },
      { property: "og:description", content: "Your Creators.app dashboard: what's happening with your page today." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Lines() {
  return (
    <div className="space-y-3.5">
      {[60, 41, 60, 41, 60, 41].map((w, i) => (
        <div key={i} className={i === 0 ? "h-2.5 rounded-full bg-tile" : "h-2.5 rounded-full bg-disabled"} style={{ width: `${w}%` }} />
      ))}
    </div>
  );
}

function Dashboard() {
  const { profile } = useDemo();
  return (
    <Shell>
      <h1 className="text-[26px] font-semibold text-ink">Good afternoon, {profile.first}</h1>
      <p className="mt-6 text-[15px] text-ink-soft">Here’s what’s happening with your page today.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[116px] rounded-2xl border border-line p-5">
            <div className="h-2.5 w-24 rounded-full bg-tile" />
            <div className="mt-3 h-6 w-16 rounded-md bg-disabled" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2" aria-hidden="true">
        <div className="h-[400px] rounded-2xl border border-line p-5">
          <Lines />
        </div>
        <div className="h-[400px] rounded-2xl border border-line p-5">
          <Lines />
        </div>
      </div>
    </Shell>
  );
}
