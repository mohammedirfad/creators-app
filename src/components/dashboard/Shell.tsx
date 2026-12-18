import { Link, useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Handshake,
  Home,
  Images,
  LogOut,
  Menu,
  MessageCircle,
  Video,
  Wallet,
  Users,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { setDemo, showToast, useDemo } from "@/lib/demo-store";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

type Item = { label: string; icon: LucideIcon; to?: "/dashboard" | "/bookings" | "/settings"; badge?: number };
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Home", icon: Home, to: "/dashboard" },
      { label: "Bookings", icon: CalendarDays, to: "/bookings" },
      { label: "Messages", icon: MessageCircle },
      { label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    title: "MAIN",
    items: [
      { label: "Brands & Work", icon: Handshake, badge: 3 },
      { label: "DM Automation", icon: Zap },
      { label: "Scheduling Posts", icon: Images },
    ],
  },
  {
    title: "MORE",
    items: [
      { label: "Wallet & Earnings", icon: Wallet },
      { label: "Learn & Earn", icon: BookOpen },
    ],
  },
];

const rowClass = "flex h-[46px] w-full items-center gap-3 rounded-lg px-3 text-left text-[17px] text-ink";

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { profile } = useDemo();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const initials = `${profile.first.charAt(0)}${profile.last.charAt(0)}`.toUpperCase();
  return (
    <div className="flex h-full flex-col bg-mist px-6 py-8">
      <div className="flex items-center gap-2.5">
        <span className="size-[26px] rounded-md bg-ink" aria-hidden="true" />
        <span className="text-[17px] font-semibold text-ink">Creators.app</span>
      </div>
      <p className="mt-5 text-[13px] text-subtle">YOUR WEBSITE</p>
      <Link
        to="/website"
        onClick={onNavigate}
        className="mt-3 grid h-[58px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl border border-line bg-white px-3 shadow-xs"
      >
        {profile.photo ? (
          <img src={profile.photo} alt="" className="size-[34px] rounded-full object-cover" />
        ) : (
          <span className="flex size-[34px] items-center justify-center rounded-full bg-ink-soft text-xs font-medium text-white">{initials}</span>
        )}
        <span className="truncate text-[15px] text-ink">creators.app/{profile.username}</span>
        <ChevronRight className="size-4 text-subtle" strokeWidth={1.5} />
      </Link>

      <nav className="mt-5 flex-1 space-y-5 overflow-y-auto" aria-label="Dashboard">
        {GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[13px] text-subtle">{group.title}</p>
            {group.items.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={onNavigate}
                  className={rowClass}
                  activeProps={{ className: "border border-line bg-white shadow-xs" }}
                >
                  <item.icon className="size-4 shrink-0" strokeWidth={1.5} />
                  {item.label}
                </Link>
              ) : (
                <button key={item.label} type="button" onClick={() => showToast(`${item.label} isn't part of this prototype yet`)} className={cn(rowClass, "hover:bg-white/60")}>
                  <item.icon className="size-4 shrink-0" strokeWidth={1.5} />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <span className="flex size-5 items-center justify-center rounded-full bg-badge text-xs text-white">{item.badge}</span>
                  )}
                </button>
              ),
            )}
          </div>
        ))}
      </nav>

      <div className="relative mt-4">
        {menu && (
          <div className="absolute inset-x-0 bottom-full mb-2 rounded-xl border border-line bg-white p-1.5 shadow-pop">
          <button type="button" onClick={() => { setMenu(false); navigate({ to: "/settings" }); }} className="flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-[15px] text-ink hover:bg-mist">
            <Users className="size-4" strokeWidth={1.5} />
            Profile settings
          </button>
            <button
              type="button"
            onClick={() => void logout().then(() => navigate({ to: "/" })).catch(() => showToast("Could not sign out. Try again."))}
              className="flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-[15px] text-ink hover:bg-mist"
            >
              <LogOut className="size-4" strokeWidth={1.5} />
              Log out
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => setMenu((m) => !m)}
          aria-expanded={menu}
          className="grid h-[66px] w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-line bg-white px-3 text-left shadow-xs"
        >
          <span className="flex size-[34px] items-center justify-center rounded-full bg-ink-soft text-xs font-medium text-white">KD</span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] text-ink">{user ? `${user.firstName} ${user.lastName}`.trim() : "Creator"}</span>
            <span className="block truncate text-xs text-subtle">{user?.email}</span>
          </span>
          <span className="flex flex-col text-ink">
            <ChevronUp className="size-4" strokeWidth={1.5} />
            <ChevronDown className="size-4" strokeWidth={1.5} />
          </span>
        </button>
      </div>
    </div>
  );
}

function CallNudge() {
  const { callState } = useDemo();
  const navigate = useNavigate();
  const [hidden, setHidden] = useState<string | null>(null);
  if (callState === "later" || hidden === callState) return null;
  const live = callState === "live";
  return (
    <div role="status" className="fixed top-4 right-4 left-4 z-40 rounded-2xl border border-line bg-white p-4 shadow-pop sm:top-8 sm:left-auto sm:w-[378px]">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3.5">
        <span className="flex size-10 items-center justify-center rounded-full bg-mist text-[15px] font-medium text-ink">K</span>
        <div>
          <p className={cn("flex items-center gap-1.5 text-[11px] font-medium tracking-wide", live ? "text-live" : "text-ink-soft")}>
            {live && <span className="size-1.5 rounded-full bg-live" />}
            {live ? "LIVE NOW" : "STARTS IN 10 MIN"}
          </p>
          <p className="mt-0.5 text-base leading-snug font-medium text-ink">
            {live ? "Kabir is waiting — your call has started" : "Your call with Kabir is coming up"}
          </p>
          <p className="mt-1 text-xs text-subtle">Kabir Singh · Video · 30 min</p>
        </div>
        <button type="button" aria-label="Close" onClick={() => setHidden(callState)} className="self-start text-subtle hover:text-ink">
          <X className="size-4" strokeWidth={1.5} />
        </button>
      </div>
      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setHidden(callState);
            if (!live) showToast("We'll remind you again in 5 minutes");
          }}
          className="h-9 rounded-lg border border-line bg-white text-sm font-medium text-ink hover:bg-mist"
        >
          {live ? "Dismiss" : "Remind me in 5 min"}
        </button>
        <button
          type="button"
          onClick={() => {
            setHidden(callState);
            navigate({ to: "/bookings" });
            showToast(live ? "Joining your call with Kabir…" : "Opening the lobby…");
          }}
          className={cn("flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-medium text-white", live ? "bg-live hover:bg-live/90" : "bg-ink hover:bg-ink-soft")}
        >
          <Video className="size-4" strokeWidth={1.5} />
          {live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </div>
  );
}

function ToastBar() {
  const { toast } = useDemo();
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setDemo((s) => (s.toast?.id === toast.id ? { toast: null } : {})), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-8 z-[60] flex justify-center">
      <div role="status" className="pointer-events-auto flex min-h-[44px] items-center gap-3.5 rounded-xl bg-success px-5 py-2.5 text-sm font-medium text-white shadow-pop">
        <Check className="size-4 shrink-0" strokeWidth={1.75} />
        {toast.text}
        {toast.undo && (
          <button
            type="button"
            onClick={() => {
              toast.undo?.();
              setDemo({ toast: null });
            }}
            className="font-semibold underline underline-offset-2"
          >
            Undo
          </button>
        )}
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { if (!loading && !user) void navigate({ to: "/" }); }, [loading, user, navigate]);
  if (loading || !user) return <div className="flex min-h-screen items-center justify-center text-sm text-subtle">Loading your account…</div>;
  return (
    <div className="min-h-screen bg-white font-sans text-ink lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen border-r border-line lg:block">
        <Sidebar />
      </aside>
      <div className="flex h-14 items-center gap-3 border-b border-line bg-mist px-4 lg:hidden">
        <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="flex size-9 items-center justify-center rounded-lg border border-line bg-white">
          <Menu className="size-4" strokeWidth={1.5} />
        </button>
        <span className="text-[17px] font-semibold">Creators.app</span>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/30" onClick={() => setOpen(false)} />
          <div className="relative h-full w-[280px] max-w-[85vw] shadow-pop">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
      <main className="min-w-0 px-4 py-8 sm:px-9 sm:py-10">{children}</main>
      <CallNudge />
      <ToastBar />
    </div>
  );
}

export function Modal({
  label,
  onClose,
  children,
  className,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-ink/40"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pointer-events-none flex min-h-full items-center justify-center p-4 *:pointer-events-auto">
        <div role="dialog" aria-modal="true" aria-label={label} className={cn("w-full rounded-[20px] bg-white p-7 shadow-modal", className)}>
          {children}
        </div>
      </div>
    </div>
  );
}

export const outlineBtn = "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-mist";
export const inkBtn = "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-ink px-4 text-[15px] font-medium text-white hover:bg-ink-soft";
