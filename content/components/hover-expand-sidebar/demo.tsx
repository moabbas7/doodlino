"use client";

import HoverExpandSidebar from "@/components/ui/hover-expand-sidebar";

const STATS = [
  { label: "Monthly revenue", value: "$48,210", change: "+12.4%" },
  { label: "Active projects", value: "23", change: "+3" },
  { label: "Open tickets", value: "41", change: "-8" },
];

const ACTIVITY = [
  { who: "Jonas Becker", what: "moved Brand refresh to Review", when: "4 min ago", img: 12 },
  { who: "Priya Raman", what: "commented on Q3 roadmap", when: "22 min ago", img: 32 },
  { who: "Leo Martins", what: "uploaded 14 files to Spring campaign", when: "1 h ago", img: 15 },
  { who: "Ana Sousa", what: "closed 6 tickets in Support", when: "3 h ago", img: 45 },
];

export default function Demo() {
  return (
    <div className="h-screen w-full">
      <HoverExpandSidebar>
        <div className="mx-auto max-w-5xl p-6 md:p-10">
          <p className="text-sm text-muted-foreground">Good morning, Maya</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">Hover the rail on the left to expand it.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {STATS.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums">{s.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{s.change} vs last month</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl border border-border bg-card shadow-sm">
            <h2 className="border-b border-border px-5 py-4 text-sm font-semibold">Recent activity</h2>
            <ul className="divide-y divide-border">
              {ACTIVITY.map((a) => (
                <li key={a.who} className="flex items-center gap-3 px-5 py-3.5">
                  <img src={`https://i.pravatar.cc/64?img=${a.img}`} alt={a.who} width={32} height={32} className="size-8 rounded-full" />
                  <p className="min-w-0 flex-1 truncate text-sm">
                    <span className="font-medium">{a.who}</span> <span className="text-muted-foreground">{a.what}</span>
                  </p>
                  <span className="shrink-0 text-xs text-muted-foreground">{a.when}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </HoverExpandSidebar>
    </div>
  );
}
