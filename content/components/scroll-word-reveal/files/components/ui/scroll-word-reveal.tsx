"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export interface ScrollWordRevealProps {
  text: string;
  /** How faint words are before they are reached (0 to 1). */
  from?: number;
  className?: string;
}

function Word({ word, progress, range, from }: { word: string; progress: MotionValue<number>; range: [number, number]; from: number }) {
  const opacity = useTransform(progress, range, [from, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <span className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity, y }} className="inline-block">{word}</motion.span>
    </span>
  );
}

/** A paragraph whose words light up one after another as it scrolls up through the screen. */
export default function ScrollWordReveal({ text, from = 0.15, className }: ScrollWordRevealProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.4"] });
  const words = text.split(/\s+/).filter(Boolean);

  if (reduce) return <p className={cn("text-balance text-3xl font-semibold leading-snug tracking-tight sm:text-4xl", className)}>{text}</p>;

  return (
    <p ref={ref} aria-label={text} className={cn("flex flex-wrap text-3xl font-semibold leading-snug tracking-tight sm:text-4xl", className)}>
      <span aria-hidden="true" className="contents">
        {words.map((w, i) => (
          <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} from={from} />
        ))}
      </span>
    </p>
  );
}
