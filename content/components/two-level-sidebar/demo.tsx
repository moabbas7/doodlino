"use client";

import { useState } from "react";
import { AudioLines, ChartNoAxesColumn, Mic, SlidersHorizontal, UsersRound } from "lucide-react";
import TwoLevelSidebar, { type SidebarSection } from "@/components/ui/two-level-sidebar";

const sections: SidebarSection[] = [
  {
    id: "episodes",
    label: "Episodes",
    icon: AudioLines,
    groups: [
      { links: [{ label: "In progress", count: 3 }, { label: "Scheduled", count: 2 }, { label: "Published", count: 86 }] },
      { title: "Shows", links: [{ label: "Low Tide", dot: "#2b7a78" }, { label: "The Long Table", dot: "#d9643a" }, { label: "Night Shift", dot: "#4b5bb5" }] },
    ],
    footer: (
      <div>
        <p className="text-sm font-medium">6.2 of 10 hours used</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[62%] rounded-full bg-foreground" />
        </div>
      </div>
    ),
  },
  { id: "guests", label: "Guests", icon: UsersRound, alert: true, groups: [{ links: [{ label: "Invited", count: 5 }, { label: "Confirmed", count: 4 }, { label: "Everyone", count: 131 }] }, { title: "To do", links: [{ label: "Send questions", count: 2 }, { label: "Release forms", count: 1 }] }] },
  { id: "studio", label: "Studio", icon: Mic, groups: [{ links: [{ label: "Record now" }, { label: "Rooms", count: 2 }] }, { title: "Sound", links: [{ label: "Intro music" }, { label: "Cleanup presets", count: 4 }] }] },
  { id: "audience", label: "Audience", icon: ChartNoAxesColumn, groups: [{ links: [{ label: "Listeners" }, { label: "Where they stop" }, { label: "Places" }] }] },
  { id: "settings", label: "Settings", icon: SlidersHorizontal, groups: [{ links: [{ label: "Feed" }, { label: "Team", count: 6 }, { label: "Billing" }] }] },
];

const rows = [
  ["What the harbour master hears", "Low Tide", "mixing", "38 min"],
  ["Bread at four in the morning", "The Long Table", "waiting for music", "51 min"],
  ["A lighthouse without a keeper", "Low Tide", "recording on Friday", ""],
];

export default function Demo() {
  const [page, setPage] = useState("In progress");
  return (
    <TwoLevelSidebar
      sections={sections}
      onNavigate={(_, link) => setPage(link)}
      logo={<span className="grid size-9 place-items-center rounded-full bg-orange-500 text-lg font-bold text-white">f</span>}
      // eslint-disable-next-line @next/next/no-img-element
      account={<img src="https://i.pravatar.cc/80?img=12" alt="Signed in as Jonas" className="size-9 rounded-full" />}
      className="h-screen min-h-[560px] w-full"
    >
      <main className="p-6 sm:p-10">
        <h1 className="text-2xl font-semibold tracking-tight">{page}</h1>
        <ul className="mt-6 divide-y border-y">
          {rows.map(([name, show, state, length]) => (
            <li key={name} className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="truncate font-medium">{name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {show}, {state}
                </p>
              </div>
              <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{length}</span>
            </li>
          ))}
        </ul>
      </main>
    </TwoLevelSidebar>
  );
}
