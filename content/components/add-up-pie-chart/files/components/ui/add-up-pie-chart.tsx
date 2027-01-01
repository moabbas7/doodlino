"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface PieSlice {
  label: string;
  value: number;
  color: string;
}
export interface AddUpPieChartProps {
  title: string;
  slices: PieSlice[];
  /** Writes a value, for example with a currency. */
  format?: (value: number) => string;
  /** What the whole pie is, shown while nothing is picked. */
  whole?: string;
  defaultPicked?: string[];
  className?: string;
}

const R = 150, HOLE = 84, C = 200;
const at = (r: number, a: number) => `${(C + r * Math.sin(a)).toFixed(2)} ${(C - r * Math.cos(a)).toFixed(2)}`;
function wedge(from: number, to: number) {
  const big = to - from > Math.PI ? 1 : 0;
  return `M${at(R, from)}A${R} ${R} 0 ${big} 1 ${at(R, to)}L${at(HOLE, to)}A${HOLE} ${HOLE} 0 ${big} 0 ${at(HOLE, from)}Z`;
}

/** A number that counts to its new value. */
function Count({ value, format }: { value: number; format: (v: number) => string }) {
  const reduce = useReducedMotion();
  const n = useMotionValue(value);
  const [shown, setShown] = useState(value);
  useMotionValueEvent(n, "change", (v) => setShown(Math.round(v)));
  useEffect(() => {
    const run = animate(n, value, { duration: reduce ? 0 : 0.45, ease: "easeOut" });
    return () => run.stop();
  }, [n, value, reduce]);
  return format(shown);
}

/**
 * A pie chart that does the sum for you. Pick the slices you wonder about: they step out of the pie
 * and the middle adds them up, as an amount and as a share of the whole.
 */
export default function AddUpPieChart({ title, slices, format = (v) => v.toLocaleString("en-US"), whole = "in total", defaultPicked = [], className }: AddUpPieChartProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [picked, setPicked] = useState(defaultPicked);
  const [hover, setHover] = useState<string | null>(null);
  const total = slices.reduce((n, s) => n + s.value, 0);
  const sum = slices.filter((s) => picked.includes(s.label)).reduce((n, s) => n + s.value, 0);
  const share = (v: number) => {
    const p = (v / total) * 100;
    return `${p > 0 && p < 1 ? "<1" : Math.round(p)}%`;
  };
  const toggle = (label: string) => setPicked(picked.includes(label) ? picked.filter((p) => p !== label) : [...picked, label]);
  const parts = slices.map((s, i) => {
    const before = slices.slice(0, i).reduce((n, o) => n + o.value, 0);
    return { ...s, from: (before / total) * Math.PI * 2, to: ((before + s.value) / total) * Math.PI * 2 };
  });
  const clear = (e: KeyboardEvent) => e.key === "Escape" && setPicked([]);

  return (
    <section aria-labelledby={`${id}-title`} onKeyDown={clear} className={cn("w-full max-w-4xl", className)}>
      <h2 id={`${id}-title`} className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      <div className="mt-6 grid items-center gap-8 md:grid-cols-2 md:gap-12">
        <div className="relative mx-auto w-full max-w-[400px]">
          {/* The list next to it says the same and takes the keyboard. */}
          <svg viewBox="0 0 400 400" aria-hidden="true" className="w-full overflow-visible">
            {parts.map((s) => {
              const on = picked.includes(s.label), mid = (s.from + s.to) / 2;
              const out = on ? 24 : hover === s.label ? 8 : 0;
              return (
                <motion.path
                  key={s.label}
                  d={wedge(s.from, s.to)}
                  fill={s.color}
                  className="cursor-pointer stroke-background"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  initial={false}
                  animate={{ x: Math.sin(mid) * out, y: -Math.cos(mid) * out, opacity: picked.length && !on ? 0.32 : 1 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 24 }}
                  onClick={() => toggle(s.label)}
                  onPointerEnter={() => setHover(s.label)}
                  onPointerLeave={() => setHover(null)}
                />
              );
            })}
          </svg>
          <div role="status" className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <p className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
              <Count value={picked.length ? sum : total} format={format} />
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{picked.length ? `${share(sum)} of ${format(total)}` : whole}</p>
          </div>
        </div>
        <div>
          <ul className="space-y-1">
            {parts.map((s) => {
              const on = picked.includes(s.label);
              return (
                <li key={s.label}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(s.label)}
                    onPointerEnter={() => setHover(s.label)}
                    onPointerLeave={() => setHover(null)}
                    className={cn("grid h-12 w-full grid-cols-[auto_1fr_auto_3rem] items-center gap-3 rounded-xl px-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", on ? "bg-muted" : "hover:bg-muted/60")}
                  >
                    <span aria-hidden="true" className="grid size-5 place-items-center rounded-md border-2 transition-colors" style={{ borderColor: s.color, background: on ? s.color : "transparent" }}>
                      <svg viewBox="0 0 12 12" className={cn("size-3 transition-opacity", on ? "opacity-100" : "opacity-0")}>
                        <path d="M2 6.4 4.8 9 10 3.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span className="truncate font-medium">{s.label}</span>
                    <span className="tabular-nums">{format(s.value)}</span>
                    <span className="text-right text-sm tabular-nums text-muted-foreground">{share(s.value)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button type="button" disabled={!picked.length} onClick={() => setPicked([])} className="mt-3 ml-3 h-9 rounded-md text-sm font-medium underline underline-offset-4 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-0">
            Start again
          </button>
        </div>
      </div>
    </section>
  );
}
