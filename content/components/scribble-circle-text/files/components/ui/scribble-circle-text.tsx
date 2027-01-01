"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ScribbleCircleTextProps {
  before?: string;
  /** The words that get circled by hand. */
  highlight: string;
  after?: string;
  /** Colour of the pen stroke. */
  color?: string;
  /** Seconds the stroke takes to draw. */
  duration?: number;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
}

// A loose, slightly overshooting loop, like a quick circle drawn with a marker.
const LOOP = "M 268 28 C 230 8, 90 4, 34 26 C -4 41, 6 86, 70 98 C 150 112, 272 102, 292 64 C 306 36, 250 14, 176 12 C 120 10, 70 16, 46 24";

/** A heading where one phrase gets circled by a hand-drawn pen stroke when it scrolls into view. */
export default function ScribbleCircleText({ before, highlight, after, color = "#ef4444", duration = 1.4, as = "h2", className }: ScribbleCircleTextProps) {
  const reduce = useReducedMotion();
  const Tag = as;
  return (
    <Tag className={cn("text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl", className)}>
      {before && <>{before} </>}
      <span className="relative inline-block whitespace-nowrap px-1">
        <span className="relative z-10">{highlight}</span>
        <svg aria-hidden="true" viewBox="0 0 300 110" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-[12%] -inset-y-[30%] h-[160%] w-[124%] overflow-visible">
          <motion.path
            d={LOOP}
            fill="none"
            stroke={color}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            initial={reduce ? { pathLength: 1 } : { pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ pathLength: { duration, ease: [0.65, 0, 0.35, 1], delay: 0.2 }, opacity: { duration: 0.01, delay: 0.2 } }}
          />
        </svg>
      </span>
      {after && <> {after}</>}
    </Tag>
  );
}
