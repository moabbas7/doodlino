"use client";

import { useState, type ReactNode } from "react";
import { ListMusic, Menu, Pause, Play, Search } from "lucide-react";
import PushAsideSheet, { type SheetSide } from "@/components/ui/push-aside-sheet";

const stations = [
  { name: "Harbour Night", what: "Slow jazz and ship horns", color: "#22577a" },
  { name: "Radio Orchard", what: "Folk from four countries", color: "#588157" },
  { name: "Kitchen FM", what: "Songs to chop onions to", color: "#d1495b" },
  { name: "Static Garden", what: "Quiet electronics", color: "#7b5ea7" },
  { name: "The Long Tram", what: "One record, both sides", color: "#e09f3e" },
  { name: "Attic Classics", what: "Piano, a bit out of tune", color: "#495867" },
];
const round = "grid size-11 place-items-center rounded-full bg-muted outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring";

function Row({ s }: { s: (typeof stations)[number] }) {
  return (
    <span className="flex items-center gap-3">
      <span className="size-10 shrink-0 rounded-lg" style={{ background: s.color }} />
      <span className="min-w-0 text-left">
        <span className="block truncate font-medium">{s.name}</span>
        <span className="block truncate text-sm text-muted-foreground">{s.what}</span>
      </span>
    </span>
  );
}

export default function Demo() {
  const [side, setSide] = useState<SheetSide | null>(null);
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(true);
  const [find, setFind] = useState("");
  const now = stations[at];
  const list = (all: typeof stations) => (
    <ul className="-mx-2">
      {all.map((s) => (
        <li key={s.name}>
          <button type="button" onClick={() => (setAt(stations.indexOf(s)), setSide(null))} className="w-full rounded-xl p-2 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            <Row s={s} />
          </button>
        </li>
      ))}
    </ul>
  );
  const sheets: Record<SheetSide, { title: string; body: ReactNode }> = {
    left: {
      title: "Menu",
      body: (
        <nav className="flex flex-col gap-1 text-lg font-medium">
          {["Tonight", "All stations", "Recorded shows", "Sleep timer", "About us"].map((l) => (
            <a key={l} href={`#${l}`} className="-mx-3 rounded-xl px-3 py-2.5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
              {l}
            </a>
          ))}
        </nav>
      ),
    },
    right: { title: "Up next", body: list(stations.filter((_, i) => i !== at)) },
    top: {
      title: "Find a station",
      body: (
        <>
          <input value={find} onChange={(e) => setFind(e.target.value)} aria-label="Name or mood" placeholder="Name or mood" className="mb-3 h-12 w-full rounded-xl bg-muted px-4 outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          {list(stations.filter((s) => `${s.name} ${s.what}`.toLowerCase().includes(find.toLowerCase())).slice(0, 3))}
        </>
      ),
    },
    bottom: {
      title: now.name,
      body: (
        <div className="flex flex-wrap items-center gap-6 pb-2">
          <div className="size-32 rounded-2xl" style={{ background: now.color }} />
          <div className="min-w-48 flex-1">
            <p className="text-muted-foreground">{now.what}. Live from the studio until midnight, then the tapes take over.</p>
            <button type="button" onClick={() => setOn(!on)} className="mt-4 h-11 rounded-full bg-foreground px-5 text-sm font-semibold text-background outline-none focus-visible:ring-4 focus-visible:ring-ring/40">
              {on ? "Pause" : "Play"}
            </button>
          </div>
        </div>
      ),
    },
  };

  return (
    <PushAsideSheet side={side} onClose={() => setSide(null)} title={side ? sheets[side].title : ""} sheet={side && sheets[side].body} className="h-screen min-h-[540px] w-full">
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between p-4">
          <button type="button" aria-label="Menu" onClick={() => setSide("left")} className={round}>
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setSide("top")} className="flex h-11 items-center gap-2 rounded-full bg-muted px-5 text-sm text-muted-foreground outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring">
            <Search className="size-4" aria-hidden="true" /> Find a station
          </button>
          <button type="button" aria-label="Up next" onClick={() => setSide("right")} className={round}>
            <ListMusic className="size-5" aria-hidden="true" />
          </button>
        </header>
        <main className="grid min-h-0 flex-1 content-center gap-6 overflow-y-auto px-6 sm:px-12">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">On air tonight</h1>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {stations.map((s, i) => (
              <li key={s.name}>
                <button type="button" onClick={() => setAt(i)} style={{ background: s.color }} className="flex h-28 w-full items-end rounded-2xl p-4 text-left font-semibold text-white outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-ring/50 sm:h-32">
                  {s.name}
                </button>
              </li>
            ))}
          </ul>
        </main>
        <footer className="flex items-center gap-3 border-t p-3">
          <button type="button" aria-label={`Open ${now.name}`} onClick={() => setSide("bottom")} className="min-w-0 flex-1 rounded-xl p-1.5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            <Row s={now} />
          </button>
          <button type="button" aria-label={on ? "Pause" : "Play"} onClick={() => setOn(!on)} className={round}>
            {on ? <Pause className="size-5 fill-current" aria-hidden="true" /> : <Play className="size-5 fill-current" aria-hidden="true" />}
          </button>
        </footer>
      </div>
    </PushAsideSheet>
  );
}
