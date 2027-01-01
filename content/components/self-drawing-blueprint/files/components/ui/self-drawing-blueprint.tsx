"use client";

import { useId, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BlueprintPart {
  name: string;
  /** One or more SVG paths. */
  paths: string[];
  /** A line about the part, shown when it is chosen. */
  note?: string;
}
export interface BlueprintMeasure {
  from: [number, number];
  to: [number, number];
  text: string;
}
export interface SelfDrawingBlueprintProps {
  title: string;
  viewBox: string;
  parts: BlueprintPart[];
  measures?: BlueprintMeasure[];
  /** Seconds for one part. */
  pace?: number;
  className?: string;
}

/**
 * A technical drawing that draws itself, part after part, when it comes into view; the measures
 * follow at the end. Point at a part in the list and it is picked out in the drawing.
 */
export default function SelfDrawingBlueprint({ title, viewBox, parts, measures = [], pace = 0.9, className }: SelfDrawingBlueprintProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const seen = useInView(root, { once: true, amount: 0.35 });
  const [run, setRun] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const on = pick ?? held;
  const drawn = parts.length * pace * 0.6 + pace * 0.4;
  const go = seen ? "drawn" : "empty";

  return (
    <figure ref={root} className={cn("w-full max-w-4xl text-[#1d46c4] dark:text-[#a9c1ff]", className)}>
      <div className="relative overflow-hidden rounded-2xl border border-current/25 bg-[linear-gradient(to_right,color-mix(in_oklab,currentColor_9%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,currentColor_9%,transparent)_1px,transparent_1px)] bg-[size:20px_20px]">
        <svg key={run} viewBox={viewBox} role="img" aria-labelledby={`${id}-title`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className="block w-full">
          {parts.map((p, i) => (
            <g key={p.name} onPointerEnter={() => setPick(i)} onPointerLeave={() => setPick(null)} className="transition-opacity duration-200" style={{ opacity: on === null || on === i ? 1 : 0.22 }}>
              {p.paths.map((d, k) => (
                <g key={k}>
                  <path d={d} stroke="transparent" strokeWidth="16" />
                  <motion.path
                    d={d}
                    strokeWidth={on === i ? 3.4 : 2}
                    className="transition-[stroke-width] duration-200"
                    initial={reduce ? "drawn" : "empty"}
                    animate={go}
                    variants={{ empty: { pathLength: 0, opacity: 0 }, drawn: { pathLength: 1, opacity: 1 } }}
                    transition={{ pathLength: { duration: pace, delay: i * pace * 0.6 + k * 0.08, ease: [0.5, 0, 0.2, 1] }, opacity: { duration: 0.01, delay: i * pace * 0.6 + k * 0.08 } }}
                  />
                </g>
              ))}
            </g>
          ))}
          <motion.g initial={reduce ? "drawn" : "empty"} animate={go} variants={{ empty: { opacity: 0 }, drawn: { opacity: 0.85 } }} transition={{ duration: 0.5, delay: reduce ? 0 : drawn }} strokeWidth="1">
            {measures.map((m) => {
              const [[ax, ay], [bx, by]] = [m.from, m.to];
              const deg = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
              return (
                <g key={m.text}>
                  <path d={`M${ax} ${ay}L${bx} ${by}`} />
                  {[m.from, m.to].map(([x, y], i) => (
                    <path key={i} d="M-3 5 3-5" transform={`translate(${x} ${y}) rotate(${deg})`} strokeWidth="1.6" />
                  ))}
                  <text x="0" y="-7" transform={`translate(${(ax + bx) / 2} ${(ay + by) / 2}) rotate(${deg})`} textAnchor="middle" fontSize="14" fill="currentColor" stroke="none" className="tabular-nums">
                    {m.text}
                  </text>
                </g>
              );
            })}
          </motion.g>
        </svg>
        <button type="button" onClick={() => setRun(run + 1)} aria-label="Draw it again" className="absolute right-3 top-3 grid size-10 place-items-center rounded-full transition-colors hover:bg-current/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current">
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
      </div>
      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <span id={`${id}-title`} className="text-lg font-semibold text-foreground">
          {title}
        </span>
        <ul className="-mx-3 flex flex-wrap">
          {parts.map((p, i) => (
            <li key={p.name}>
              <button type="button" aria-pressed={held === i} onPointerEnter={() => setPick(i)} onPointerLeave={() => setPick(null)} onClick={() => setHeld(held === i ? null : i)} className={cn("h-9 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on === i ? "bg-current/10" : "text-muted-foreground hover:text-current")}>
                {p.name}
              </button>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className="min-h-6 w-full text-pretty text-muted-foreground">
          {on === null ? "Point at a part to pick it out." : parts[on].note}
        </p>
      </figcaption>
    </figure>
  );
}
