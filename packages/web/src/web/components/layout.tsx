import {
  AudioLines,
  CalendarDays,
  ClipboardList,
  Compass,
  FolderOpen,
  Grid2x2,
  House,
  Moon,
  StickyNote,
} from "lucide-react";
import type * as React from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { clockTime, todayKey } from "../lib/dates";
import { progress, tasksOn, xpFor } from "../lib/study";
import { useTasks } from "../queries/tasks";
import { ProgressBar } from "./ui/kit";

const NAV = [
  { to: "/", label: "Home", short: "Home", icon: House },
  { to: "/dashboard", label: "Dashboard", short: "Subj", icon: Grid2x2 },
  { to: "/calendar", label: "Calendar", short: "Cal", icon: CalendarDays },
  { to: "/planner", label: "Planner", short: "Week", icon: ClipboardList },
  { to: "/notes", label: "Notes", short: "Notes", icon: StickyNote },
  { to: "/archive", label: "Archived", short: "Files", icon: FolderOpen },
  { to: "/nexus", label: "N.E.X.U.S.", short: "Nexus", icon: AudioLines },
  { to: "/balance", label: "Balance", short: "Rest", icon: Moon },
  { to: "/resources", label: "Resources", short: "Links", icon: Compass },
];

function NavRail() {
  const [path] = useLocation();
  const tasks = useTasks();
  const all = tasks.data ?? [];
  const xp = xpFor(all);
  const today = progress(tasksOn(all, todayKey()));

  return (
    <aside className="fixed top-0 left-0 z-30 hidden h-full w-[224px] flex-col border-r border-edge bg-[#070d12]/95 backdrop-blur lg:flex">
      <div className="border-b border-edge px-5 py-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-[3px] border border-ice/45 bg-ice/15 shadow-[inset_1px_1px_0_rgba(207,247,255,.25)]">
            <span className="block h-3 w-3 bg-ice shadow-[0_0_10px_var(--color-ice)]" />
          </span>
          <div>
            <div className="pixel text-[16px] text-icebright">STUDY BASE</div>
            <div className="label-micro mt-0.5">Selim's world</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 p-3">
        {NAV.map((item) => {
          const active = path === item.to;
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "pixel flex items-center gap-3 rounded-[3px] border px-3 py-2.5 text-[11px] uppercase transition-all duration-150",
                active
                  ? "border-ice/50 bg-ice/15 text-icebright shadow-[inset_1px_1px_0_rgba(207,247,255,.2),inset_-1px_-1px_0_rgba(0,0,0,.5)]"
                  : "border-transparent text-fgmuted hover:border-edge hover:bg-panel2 hover:text-icebright",
              )}
            >
              <Icon size={15} strokeWidth={2.2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-edge p-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="label-micro">Today</span>
            <span className="pixel text-[11px] text-ice">
              {Math.round(today.pct)}%
            </span>
          </div>
          <ProgressBar value={today.pct} height={10} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="label-micro">Level {xp.level}</span>
            <span className="pixel text-[10px] text-fgmuted">{xp.xp} xp</span>
          </div>
          <ProgressBar
            value={xp.intoLevel}
            height={8}
            color="var(--color-emerald2)"
            notches={false}
          />
        </div>
      </div>
    </aside>
  );
}

function Hotbar() {
  const [path] = useLocation();
  return (
    <nav
      className="fixed bottom-0 left-0 z-[10001] w-full border-t border-edge bg-[#070d12] px-2 pt-2 lg:hidden"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-lg justify-between gap-[3px]">
        {NAV.map((item) => {
          const active = path === item.to;
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[3px] border py-2 transition-all duration-150",
                active
                  ? "border-ice/55 bg-ice/15 text-icebright shadow-[inset_1px_1px_0_rgba(207,247,255,.22),inset_-1px_-1px_0_rgba(0,0,0,.5)]"
                  : "border-edge/60 bg-panel/70 text-fgmuted",
              )}
            >
              <Icon size={16} strokeWidth={2.2} />
              <span className="pixel text-[7px] uppercase">{item.short}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function MobileTop() {
  const [path] = useLocation();
  const current = NAV.find((n) => n.to === path);
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-edge bg-[#070d12]/90 px-4 py-3 backdrop-blur lg:hidden">
      <div className="flex items-center gap-2">
        <span className="block h-2.5 w-2.5 bg-ice shadow-[0_0_10px_var(--color-ice)]" />
        <span className="pixel text-[14px] text-icebright uppercase">
          {current?.label ?? "Study Base"}
        </span>
      </div>
      <span className="pixel text-[13px] text-fgmuted">{clockTime()}</span>
    </header>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:pl-[224px]">
      <NavRail />
      <MobileTop />
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-4 pb-28 sm:px-6 lg:pt-8 lg:pb-14">
        {children}
      </main>
      <Hotbar />
    </div>
  );
}
