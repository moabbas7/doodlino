"use client";

import { useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface RingYear {
  year: number;
  title: string;
  text: string;
  /** How good the year was, 1 to 10. Good years grow wide rings. */
  growth: number;
}
export interface TreeRingAboutProps {
  title: string;
  text: string;
  /** Oldest first. */
  years: RingYear[];
  className?: string;
}

const C = 200;

/** A closed ring that is not quite round, and never twice the same. */
function ring(r: number, n: number) {
  const points = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    const w = r * (0.022 * Math.sin(a * 2 + 0.6) + 0.016 * Math.sin(a * 3 + n * 0.35) + 0.007 * Math.sin(a * 7 + n * 1.9));
    return [C + Math.cos(a) * (r + w), C + Math.sin(a) * (r + w) * 0.97];
  });
  const mid = (i: number) => [(points[i % 40][0] + points[(i + 1) % 40][0]) / 2, (points[i % 40][1] + points[(i + 1) % 40][1]) / 2].map((v) => v.toFixed(1)).join(" ");
  return `M${mid(0)}${points.map((_, i) => `Q${points[(i + 1) % 40].map((v) => v.toFixed(1)).join(" ")} ${mid(i + 1)}`).join("")}Z`;
}

/**
 * The story of a company as a cut tree: one ring for every year, wide for the good ones and thin
 * for the hard ones. Point at a ring, or walk through the years, and it tells what happened.
 */
export default function TreeRingAbout({ title, text, years, className }: TreeRingAboutProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const wood = useRef<SVGSVGElement>(null);
  const seen = useInView(wood, { once: true, amount: 0.4 });
  const [at, setAt] = useState(years.length - 1);
  const edges = useMemo(() => {
    const sum = years.reduce((n, y) => n + y.growth, 0);
    return years.map((_, i) => 14 + (years.slice(0, i + 1).reduce((n, y) => n + y.growth, 0) / sum) * 162);
  }, [years]);
  const now = years[at];

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const d = Math.hypot(((e.clientX - r.left) / r.width) * 400 - C, ((e.clientY - r.top) / r.height) * 400 - C);
    const hit = edges.findIndex((edge) => d <= edge);
    if (hit >= 0) setAt(hit);
    else if (d < 192) setAt(years.length - 1);
  };

  return (
    <section aria-labelledby={`${id}-title`} className={cn("grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16", className)}>
      <svg ref={wood} viewBox="0 0 400 400" aria-hidden="true" onPointerMove={point} onPointerDown={point} className="mx-auto w-full max-w-[520px] cursor-crosshair touch-pan-y drop-shadow-[0_24px_30px_rgb(60_30_10/0.28)]">
        <path d={ring(188, 40)} fill="#4a2f1f" />
        <path d={ring(183, 41)} fill="#7a5134" />
        <path d={ring(177, years.length)} fill="#e2b77e" />
        {[...years].reverse().map((y, k) => {
          const i = years.length - 1 - k, on = i === at;
          return (
            <motion.path
              key={y.year}
              d={ring(edges[i], i)}
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: seen || reduce ? 1 : 0, fill: on ? "#f0672f" : i % 2 ? "#eccb98" : "#e6c08b" }}
              transition={{ scale: { delay: i * 0.07, type: "spring", stiffness: 90, damping: 16 }, fill: { duration: 0.18 } }}
              style={{ transformOrigin: `${C}px ${C}px` }}
              stroke="#b07a45"
              strokeWidth={1.4}
            />
          );
        })}
        <circle cx={C} cy={C} r="4" fill="#8a5a33" />
        <path d={`M${C + 12} ${C - 8}L${C + 132} ${C - 96}l-3 9 12-1Z`} fill="#9c6a3c" opacity="0.55" />
      </svg>
      <div>
        <h2 id={`${id}-title`} className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h2>
        <p className="mt-4 max-w-lg text-pretty text-lg text-muted-foreground">{text}</p>
        <div className="mt-9 min-h-48 sm:min-h-44" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={now.year} initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }}>
              <p className="text-6xl font-semibold tracking-tight tabular-nums text-[#d9531e] dark:text-[#ff8a55]">{now.year}</p>
              <h3 className="mt-3 text-xl font-semibold">{now.title}</h3>
              <p className="mt-1 max-w-md text-pretty text-muted-foreground">{now.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <input
          type="range"
          min={0}
          max={years.length - 1}
          value={at}
          onChange={(e) => setAt(Number(e.target.value))}
          aria-label="Year"
          aria-valuetext={`${now.year}, ${now.title}`}
          className="mt-4 h-2 w-full max-w-md cursor-grab appearance-none rounded-full bg-foreground/12 outline-none active:cursor-grabbing [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#f0672f] [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#f0672f] focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-[#f0672f]/35"
        />
        <div aria-hidden="true" className="mt-2 flex max-w-md justify-between text-sm tabular-nums text-muted-foreground">
          <span>{years[0].year}</span>
          <span>{years[years.length - 1].year}</span>
        </div>
      </div>
    </section>
  );
}
