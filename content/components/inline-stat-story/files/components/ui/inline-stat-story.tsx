"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface StoryStat {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** What the number means, shown when it is chosen. */
  note: string;
  color: string;
  /** Its history, drawn as small bars. The last one is now. */
  trend: number[];
  /** First and last label under the bars, e.g. ["2021", "2026"]. */
  span: [string, string];
}

export interface InlineStatStoryProps {
  /** The sentence, in order: plain words and the numbers between them. */
  story: (string | StoryStat)[];
  className?: string;
}

function Count({ stat, run }: { stat: StoryStat; run: boolean }) {
  const out = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const { value, decimals = 0, prefix = "", suffix = "" } = stat;
  const write = (n: number) => `${prefix}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;

  useEffect(() => {
    const el = out.current;
    if (!el || !run) return;
    const show = (n: number) => {
      el.textContent = `${prefix}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
    };
    if (reduce) return show(value);
    const go = animate(0, value, { duration: 1.5, ease: [0.2, 0.7, 0.2, 1], onUpdate: show });
    return () => go.stop();
  }, [run, reduce, value, decimals, prefix, suffix]);

  // The full number always keeps its room, so the sentence does not jump while it counts.
  return (
    <span className="relative inline-block tabular-nums">
      <span className="invisible">{write(value)}</span>
      <span ref={out} aria-hidden="true" className="absolute inset-0 text-center">
        {write(run ? value : 0)}
      </span>
    </span>
  );
}

/** A shade of the colour that stays readable on a light and on a dark page. */
const ink = (c: string) => `color-mix(in oklab, ${c}, var(--foreground) 22%)`;

/**
 * Figures told as a sentence instead of a row of boxes. The numbers count up inside the text;
 * point at one or press it, and the panel below shows where it comes from.
 */
export default function InlineStatStory({ story, className }: InlineStatStoryProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.4 });
  const stats = story.filter((p): p is StoryStat => typeof p !== "string");
  const [active, setActive] = useState(0);
  const now = stats[active];
  const top = Math.max(...now.trend);
  const full = (s: StoryStat) => `${s.prefix ?? ""}${s.value.toLocaleString("en-US", { minimumFractionDigits: s.decimals ?? 0 })}${s.suffix ?? ""}`;

  return (
    <div ref={root} className={cn("w-full", className)}>
      <p className="text-pretty text-3xl font-medium leading-[1.35] tracking-tight sm:text-[2.75rem] sm:leading-[1.3]">
        {story.map((part, i) => {
          if (typeof part === "string") return <span key={i}>{part}</span>;
          const n = stats.indexOf(part);
          const on = n === active;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={on}
              aria-controls={`${id}-p`}
              aria-label={full(part)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(n)}
              onFocus={() => setActive(n)}
              onClick={() => setActive(n)}
              className="relative mx-[0.06em] inline-block cursor-pointer rounded-[0.28em] px-[0.22em] align-baseline font-semibold leading-[1.12] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              style={{ color: on ? "#fff" : ink(part.color), background: on ? part.color : `color-mix(in oklab, ${part.color} 16%, transparent)` }}
            >
              <Count stat={part} run={seen} />
            </button>
          );
        })}
      </p>

      <div id={`${id}-p`} aria-live="polite" className="mt-8 grid items-end gap-6 border-t pt-6 sm:mt-10 sm:grid-cols-[1fr_auto] sm:gap-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={active} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.18 }} className="self-start">
            <p className="text-lg font-semibold tabular-nums" style={{ color: ink(now.color) }}>
              {full(now)}
            </p>
            <p className="mt-1 max-w-md text-pretty text-muted-foreground">{now.note}</p>
          </motion.div>
        </AnimatePresence>
        <div role="img" aria-label={`From ${now.span[0]} to ${now.span[1]}: ${now.trend.join(", ")}`} className="w-full sm:w-72">
          <div className="flex h-24 items-end gap-1.5">
            {now.trend.map((v, i) => (
              <motion.span key={i} className="flex-1 rounded-md" initial={false} animate={{ height: seen ? `${Math.max(6, (v / top) * 100)}%` : "0%", backgroundColor: now.color, opacity: i === now.trend.length - 1 ? 1 : 0.3 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28, delay: i * 0.025 }} />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs tabular-nums text-muted-foreground">
            <span>{now.span[0]}</span>
            <span>{now.span[1]}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
