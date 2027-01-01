"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export interface DrumCounterProps {
  value: number;
  /** Number of drums before the point. */
  digits?: number;
  /** Drums after the point, painted red as on an old meter. */
  decimals?: number;
  /** Where it starts when it first comes into view. */
  from?: number;
  /** Seconds for a change of value. */
  duration?: number;
  /** Says what is counted, for screen readers: "kilometres". */
  unit?: string;
  className?: string;
}

/** One drum. `place` counts from the right: 0 is the one that turns freely. */
function Drum({ steps, place, red }: { steps: MotionValue<number>; place: number; red: boolean }) {
  const y = useTransform(steps, (n) => {
    const size = 10 ** place, whole = Math.floor(n);
    // A drum stands still until every drum to its right shows nine; then the last one carries it along.
    const carried = whole % size === size - 1 ? n - whole : 0;
    return `${-((Math.floor(whole / size) % 10) + carried) * 1.5}em`;
  });
  return (
    <span className={cn("relative block h-[1.5em] w-[1em] overflow-hidden", red ? "bg-[#b3261e] text-white" : "bg-[#17181a] text-[#f5f3ec]")}>
      <motion.span style={{ y }} className="absolute inset-x-0 top-0 block text-center">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => (
          <span key={i} className="block h-[1.5em] leading-[1.5em]">
            {n}
          </span>
        ))}
      </motion.span>
      <span className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.65),transparent_30%,rgb(255_255_255/0.1)_48%,transparent_66%,rgb(0_0_0/0.7))]" />
    </span>
  );
}

/**
 * A counter with real drums, as in a car or a water meter: each one is carried along when all its
 * neighbours pass nine. It winds up to the value when it comes into view. Size it with the font size.
 */
export default function DrumCounter({ value, digits = 6, decimals = 0, from = 0, duration = 2.2, unit, className }: DrumCounterProps) {
  const root = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const seen = useInView(root, { once: true, amount: 0.6 });
  // Counted in steps of the smallest drum, so it always comes to rest on a whole digit.
  const goal = Math.round(value * 10 ** decimals);
  const steps = useMotionValue(Math.round(from * 10 ** decimals));

  useEffect(() => {
    if (!seen) return;
    const run = animate(steps, goal, { duration: reduce ? 0 : duration, ease: [0.25, 0.1, 0.2, 1] });
    return () => run.stop();
  }, [seen, goal, duration, reduce, steps]);

  return (
    <span ref={root} className={cn("inline-flex rounded-[0.22em] bg-gradient-to-b from-[#6d7074] to-[#2b2d30] p-[0.16em] font-mono font-semibold leading-none shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_0.15em_0.4em_rgb(0_0_0/0.25)]", className)}>
      <span className="sr-only">
        {value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} {unit}
      </span>
      <span aria-hidden="true" className="flex gap-[0.05em] overflow-hidden rounded-[0.1em] bg-black">
        {Array.from({ length: digits + decimals }, (_, i) => digits + decimals - 1 - i).map((place) => (
          <Drum key={place} steps={steps} place={place} red={place < decimals} />
        ))}
      </span>
    </span>
  );
}
