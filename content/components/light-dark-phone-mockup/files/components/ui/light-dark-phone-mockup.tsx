"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LightDarkPhoneMockupProps {
  /** The same screen twice, once for each theme. */
  light: ReactNode;
  dark: ReactNode;
  /** Where the seam rests, from 0 (all dark) to 100 (all light). */
  defaultSplit?: number;
  /** Slant of the seam: how far its top is ahead of its foot, in percent of the width. */
  slant?: number;
  className?: string;
}

/**
 * A phone that shows an app in its light and its dark theme at once, cut along a slanting seam.
 * Drag the seam anywhere on the screen, or move it with the arrow keys.
 */
export default function LightDarkPhoneMockup({ light, dark, defaultSplit = 50, slant = 26, className }: LightDarkPhoneMockupProps) {
  const reduce = useReducedMotion();
  const screen = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const seen = useInView(screen, { once: true, amount: 0.5 });
  const split = useMotionValue(defaultSplit);
  const [shown, setShown] = useState(defaultSplit);
  // The seam leans, so it has to run a little past both edges to uncover a whole screen.
  const top = useTransform(split, (s) => (s / 100) * (100 + slant));
  const foot = useTransform(top, (t) => t - slant);
  const clipPath = useTransform(() => `polygon(${top.get()}% 0, 100% 0, 100% 100%, ${foot.get()}% 100%)`);
  const line = useTransform(() => `polygon(calc(${top.get()}% - 1.5px) 0, calc(${top.get()}% + 1.5px) 0, calc(${foot.get()}% + 1.5px) 100%, calc(${foot.get()}% - 1.5px) 100%)`);
  const grip = useTransform(() => `${(top.get() + foot.get()) / 2}%`);
  useMotionValueEvent(split, "change", (v) => setShown(Math.round(v)));

  useEffect(() => {
    if (!seen || reduce) return;
    const run = animate(split, [defaultSplit, 82, 22, defaultSplit], { duration: 2.6, ease: "easeInOut" });
    return () => run.stop();
  }, [seen, reduce, defaultSplit, split]);

  const go = (to: number) => animate(split, Math.min(100, Math.max(0, to)), reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 });
  const follow = (e: PointerEvent) => {
    const q = screen.current!.getBoundingClientRect();
    const x = ((e.clientX - q.left) / q.width) * 100, y = (e.clientY - q.top) / q.height;
    split.stop();
    split.set(Math.min(100, Math.max(0, ((x + slant * y) / (100 + slant)) * 100)));
  };
  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowLeft: shown - 10, ArrowDown: shown - 10, ArrowRight: shown + 10, ArrowUp: shown + 10, Home: 0, End: 100 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };
  const side = "grid size-11 place-items-center rounded-full border bg-background transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className={cn("w-full max-w-[19rem]", className)}>
      <div className="rounded-[3.1rem] bg-[linear-gradient(135deg,#5d6066,#17181a_30%,#2a2c30_70%,#6b6e74)] p-[3px] shadow-[0_40px_60px_-24px_rgb(0_0_0/0.45)]">
        <div className="rounded-[2.95rem] bg-black p-2.5">
          <div
            ref={screen}
            onPointerDown={(e) => {
              if (e.button) return;
              held.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              follow(e);
            }}
            onPointerMove={(e) => held.current && follow(e)}
            onPointerUp={() => (held.current = false)}
            onPointerCancel={() => (held.current = false)}
            className="relative aspect-[9/19.5] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[2.35rem]"
          >
            <div className="absolute inset-0">{light}</div>
            <motion.div aria-hidden="true" inert style={{ clipPath }} className="absolute inset-0">
              {dark}
            </motion.div>
            <motion.div aria-hidden="true" style={{ clipPath: line }} className="absolute inset-0 bg-white" />
            <span aria-hidden="true" className="absolute left-1/2 top-2.5 h-6 w-20 -translate-x-1/2 rounded-full bg-black" />
            <motion.div
              role="slider"
              tabIndex={0}
              aria-label="Light and dark theme"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={shown}
              aria-valuetext={`${shown} percent light`}
              onKeyDown={onKey}
              style={{ left: grip }}
              className="absolute top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black shadow-lg shadow-black/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#4f8cff]"
            >
              <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 5.5 2.5 10 7 14.5M13 5.5 17.5 10 13 14.5" />
              </svg>
            </motion.div>
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-3">
        <button type="button" aria-label="Only the light theme" onClick={() => go(100)} className={side}>
          <Sun className="size-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => go(50)} className="h-11 rounded-full border bg-background px-5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Both
        </button>
        <button type="button" aria-label="Only the dark theme" onClick={() => go(0)} className={side}>
          <Moon className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
