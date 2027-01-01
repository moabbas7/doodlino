"use client";

import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface Correction {
  was: string;
  now: string;
}
export interface RedPenTextProps {
  /** The sentence: plain pieces, and the words that get corrected, one or two at a time so that they stay on a line. An empty `now` just takes the word out. */
  parts: (string | Correction)[];
  as?: "h1" | "h2" | "h3" | "p";
  /** Colour of the pen. */
  pen?: string;
  /** Seconds for one correction. */
  pace?: number;
  /** Label of the button that lets the editor start again; leave it out for no button. */
  again?: string;
  className?: string;
}

/** Strokes of a hand in a hurry: a double line, a scribble, a wave. */
const STROKES = ["M2 58C24 50 60 62 98 47M96 60C66 54 34 68 5 66", "M2 66C10 34 16 78 26 48S38 78 48 46 62 76 70 46 84 72 98 44", "M2 56C30 44 70 66 99 50"];

/**
 * A sentence and its editor. It is written down, then a red pen goes through the weak words and
 * puts better ones above them. Screen readers get the corrected sentence straight away.
 */
export default function RedPenText({ parts, as: Tag = "h2", pen = "#d92d20", pace = 1.15, again, className }: RedPenTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [round, setRound] = useState(0);
  const words = parts.map((p, i) => ({ p, nth: parts.slice(0, i).filter((q) => typeof q !== "string").length }));
  const go = seen || reduce;
  const time = (s: number) => (reduce ? 0 : s);
  const final = parts.map((p) => (typeof p === "string" ? p : p.now)).join(" ").replace(/\s+/g, " ").replace(/ ([.,!?])/g, "$1");

  return (
    <div ref={ref} className={cn("w-full", className)}>
      <Tag className="text-balance font-semibold leading-[1.75] tracking-tight">
        <span className="sr-only">{final}</span>
        <span key={round} aria-hidden="true">
          {words.map(({ p, nth }, i) => {
            const space = i && !(typeof p === "string" && /^[.,!?]/.test(p)) ? " " : "";
            if (typeof p === "string") return space + p;
            const start = 0.7 + nth * pace;
            return (
              <span key={i}>
                {space}
                <span className="relative inline-block">
                  <motion.span initial={{ opacity: 1 }} animate={{ opacity: go ? 0.42 : 1 }} transition={{ delay: time(start + 0.3), duration: time(0.3) }}>
                    {p.was}
                  </motion.span>
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-[0.12em] inset-y-0 h-full w-[calc(100%+0.24em)] overflow-visible">
                    <motion.path d={STROKES[nth % STROKES.length]} fill="none" stroke={pen} strokeWidth="0.07em" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" initial={{ clipPath: "inset(-20% 100% -20% 0%)" }} animate={{ clipPath: go ? "inset(-20% -10% -20% 0%)" : "inset(-20% 100% -20% 0%)" }} transition={{ delay: time(start), duration: time(0.38), ease: "easeInOut" }} />
                  </svg>
                  {p.now && (
                    <motion.span
                      initial={{ clipPath: "inset(-30% 100% -30% 0%)" }}
                      animate={{ clipPath: go ? "inset(-30% -20% -30% -5%)" : "inset(-30% 100% -30% 0%)" }}
                      transition={{ delay: time(start + 0.45), duration: time(Math.min(0.6, 0.12 + p.now.length * 0.045)), ease: "linear" }}
                      style={{ color: pen, fontFamily: '"Segoe Print", "Bradley Hand", "Marker Felt", "Comic Neue", cursive' }}
                      className="absolute bottom-[calc(100%-0.62em)] left-1/2 origin-bottom -translate-x-1/2 -rotate-3 whitespace-nowrap text-[0.6em] font-bold leading-none tracking-normal"
                    >
                      {p.now}
                    </motion.span>
                  )}
                </span>
              </span>
            );
          })}
        </span>
      </Tag>
      {again && (
        <button type="button" onClick={() => setRound(round + 1)} className="mt-6 h-10 rounded-full border bg-background px-4 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          {again}
        </button>
      )}
    </div>
  );
}
