import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AuthFlow } from "@/components/auth/AuthFlow";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Creators.app — One link for your creator business" },
      { name: "description", content: "Join Creators.app as a creator: sign in with email, mobile number, Google or Apple and set up your profile." },
      { property: "og:title", content: "Creators.app — One link for your creator business" },
      { property: "og:description", content: "Join Creators.app as a creator: sign in with email, mobile number, Google or Apple and set up your profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-lofi-bg font-inter">
      <header className="grid h-[54px] grid-cols-[auto_1fr_auto] items-center gap-6 bg-lofi-nav px-5">
        <div className="h-[19px] w-[88px] bg-lofi-logo" aria-label="Logo" role="img" />
        <nav className="hidden items-center gap-7 pl-[200px] text-[11px] text-lofi-text md:flex" aria-label="Main">
          {["Nav 1", "Nav 2", "Nav 3", "Nav 4"].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </nav>
        <div className="col-start-3 flex items-center gap-6">
          <button type="button" onClick={() => setOpen(true)} className="text-[11px] text-ink hover:underline">
            Sign In
          </button>
          <button type="button" onClick={() => setOpen(true)} className="h-[26px] rounded-[3px] bg-ink px-3.5 text-[11px] text-white hover:bg-ink-soft">
            Join as a Creator
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1152px] px-5 pt-[82px] pb-24 text-center">
        <p className="text-[10px] tracking-[0.12em] text-lofi-text">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="mx-auto mt-5 max-w-[560px] text-4xl leading-[1.18] font-bold text-lofi-heading sm:text-[40px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="mx-auto mt-6 max-w-[440px] text-sm leading-[1.3] text-lofi-text">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div className="mt-4 flex justify-center gap-2.5">
          <button type="button" onClick={() => setOpen(true)} className="h-[34px] rounded-[3px] bg-lofi-button px-5 text-[11px] text-white hover:bg-lofi-heading">
            Get Started
          </button>
          <a href="#preview" className="flex h-[34px] items-center rounded-[3px] border border-lofi-logo bg-white px-5 text-[11px] text-lofi-heading hover:bg-lofi-nav">
            Learn More
          </a>
        </div>
        <div id="preview" className="mx-auto mt-4 flex aspect-[796/366] max-w-[796px] items-center justify-center bg-lofi-block text-[11px] text-lofi-text">
          IMAGE PLACEHOLDER
        </div>
      </main>

      {open && <AuthFlow onClose={() => setOpen(false)} />}
    </div>
  );
}
