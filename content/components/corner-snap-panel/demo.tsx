"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import CornerSnapPanel from "@/components/ui/corner-snap-panel";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const steps = [
  "Halve the tomatoes, salt them and roast them with the garlic for forty minutes.",
  "Soften the onions slowly in butter. They should be sweet, not brown.",
  "Add the tomatoes, a slice of stale bread and the stock. Simmer for a quarter of an hour.",
  "Blend it smooth, then stir in the cream off the heat.",
];

export default function Demo() {
  const [timers, setTimers] = useState([
    { name: "Tomatoes in the oven", left: 1475, all: 2400, on: true },
    { name: "Onions", left: 412, all: 900, on: true },
  ]);
  useEffect(() => {
    const t = window.setInterval(() => setTimers((all) => all.map((x) => (x.on && x.left ? { ...x, left: x.left - 1 } : x))), 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="relative h-[620px] w-full overflow-hidden">
      <article className="mx-auto max-w-xl px-6 py-10">
        <h1 className="text-4xl font-semibold tracking-tight">Roast tomato soup</h1>
        <p className="mt-3 text-lg text-muted-foreground">For four people, in a little over an hour.</p>
        <ol className="mt-8 list-decimal space-y-5 pl-5 text-pretty leading-relaxed marker:text-muted-foreground">
          {steps.map((s) => (
            <li key={s} className="pl-2">
              {s}
            </li>
          ))}
        </ol>
      </article>
      <CornerSnapPanel title="Timers" summary={clock(Math.min(...timers.map((t) => t.left)))}>
        <ul className="space-y-4 px-4 pb-4 pt-1">
          {timers.map((t, i) => (
            <li key={t.name} className="flex items-center gap-3">
              <button type="button" aria-label={`${t.on ? "Pause" : "Start"} ${t.name}`} onClick={() => setTimers(timers.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))} className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                {t.on ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="flex justify-between gap-2 text-sm">
                  <span className="truncate">{t.name}</span>
                  <span className="font-semibold tabular-nums">{clock(t.left)}</span>
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-[#e4572e] transition-[width] duration-1000 ease-linear" style={{ width: `${(1 - t.left / t.all) * 100}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </CornerSnapPanel>
    </div>
  );
}
