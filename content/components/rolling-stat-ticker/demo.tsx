"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import RollingStatTicker from "@/components/ui/rolling-stat-ticker";

const STATS = [
  { label: "Monthly active teams", value: 48213, suffix: "", prefix: "", decimals: 0, note: "+12% vs last quarter" },
  { label: "Revenue processed", value: 3.82, prefix: "$", suffix: "B", decimals: 2, note: "Across 61 currencies" },
  { label: "API uptime", value: 99.99, prefix: "", suffix: "%", decimals: 2, note: "Rolling 12 months" },
  { label: "Median response", value: 42, from: 380, prefix: "", suffix: " ms", decimals: 0, note: "Down from 380 ms" },
];

export default function Demo() {
  const [run, setRun] = useState(0);
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Year in review</p>
          <h3 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">Fernway in numbers</h3>
        </div>
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Replay
        </button>
      </div>
      <dl key={run} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd className="mt-2 text-3xl font-semibold tracking-tight text-card-foreground">
              <RollingStatTicker value={s.value} from={s.from} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} delay={i * 0.12} />
            </dd>
            <p className="mt-1 text-xs text-muted-foreground">{s.note}</p>
          </div>
        ))}
      </dl>
    </div>
  );
}
