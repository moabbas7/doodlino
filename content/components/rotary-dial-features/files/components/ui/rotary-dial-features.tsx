"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface DialFeature {
  name: string;
  title: string;
  text: string;
  /** Something to look at beside the text. */
  visual?: ReactNode;
}
export interface RotaryDialFeaturesProps {
  /** Names the dial: "Listening mode". */
  label: string;
  features: DialFeature[];
  defaultIndex?: number;
  onChange?: (index: number) => void;
  className?: string;
}

/** The dial turns through this many degrees from the first place to the last. */
const SWEEP = 240;

/**
 * Features on a dial, like the front of an old radio. Turn the knob, press a name around it or use
 * the arrow keys; it clicks into the next place and the panel follows.
 */
export default function RotaryDialFeatures({ label, features, defaultIndex = 0, onChange, className }: RotaryDialFeaturesProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const knob = useRef<HTMLDivElement>(null);
  const last = useRef<number | null>(null);
  const [at, setAt] = useState(defaultIndex);
  const [held, setHeld] = useState(false);
  const n = features.length;
  const step = n > 1 ? SWEEP / (n - 1) : 0;
  const angle = (i: number) => -SWEEP / 2 + i * step;
  const rotate = useMotionValue(angle(defaultIndex));
  const rest = angle(at);

  useEffect(() => {
    if (held) return;
    const run = animate(rotate, rest, reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 26 });
    return () => run.stop();
  }, [rest, held, reduce, rotate]);

  const go = (i: number) => {
    const next = Math.min(n - 1, Math.max(0, i));
    if (next === at) return;
    setAt(next);
    onChange?.(next);
  };
  const pointed = (e: PointerEvent) => {
    const q = knob.current!.getBoundingClientRect();
    return (Math.atan2(e.clientX - q.left - q.width / 2, -(e.clientY - q.top - q.height / 2)) * 180) / Math.PI;
  };
  const move = (e: PointerEvent) => {
    if (last.current === null) return;
    const a = pointed(e);
    // The short way round, so that passing six o'clock does not make it jump.
    const by = ((a - last.current + 540) % 360) - 180;
    last.current = a;
    const next = Math.max(-SWEEP / 2 - 8, Math.min(SWEEP / 2 + 8, rotate.get() + by));
    rotate.set(next);
    go(Math.round((next + SWEEP / 2) / step));
  };
  const up = () => {
    last.current = null;
    setHeld(false);
  };
  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };
  const now = features[at];

  return (
    <section aria-label={label} className={cn("grid w-full max-w-5xl items-center gap-10 md:grid-cols-[22rem_1fr] md:gap-16", className)}>
      <div className="relative mx-auto aspect-square w-full max-w-[21rem]">
        {features.map((f, i) => {
          const a = (angle(i) * Math.PI) / 180;
          return (
            <button
              key={f.name}
              type="button"
              tabIndex={-1}
              onClick={() => go(i)}
              style={{ left: `${50 + Math.sin(a) * 41}%`, top: `${50 - Math.cos(a) * 41}%` }}
              className={cn("absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors", i === at ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {f.name}
            </button>
          );
        })}
        <svg viewBox="-100 -100 200 200" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
          {Array.from({ length: (n - 1) * 5 + 1 }, (_, i) => {
            const on = i === at * 5, main = i % 5 === 0;
            return <path key={i} d={`M0 ${main ? -64 : -61}V-56`} transform={`rotate(${-SWEEP / 2 + (i * step) / 5})`} strokeWidth={main ? 2.4 : 1} strokeLinecap="round" className={cn("transition-colors duration-200", on ? "stroke-[#e8502f]" : main ? "stroke-foreground/55" : "stroke-foreground/25")} />;
          })}
        </svg>
        <div
          ref={knob}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={1}
          aria-valuemax={n}
          aria-valuenow={at + 1}
          aria-valuetext={now.name}
          aria-controls={`${id}-panel`}
          onKeyDown={onKey}
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            last.current = pointed(e);
            setHeld(true);
          }}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="absolute inset-[24%] cursor-grab touch-none rounded-full bg-[linear-gradient(160deg,#fdfdfd,#cfd2d6)] shadow-[0_14px_30px_-8px_rgb(0_0_0/0.45),0_2px_4px_rgb(0_0_0/0.2),inset_0_1px_0_white] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background active:cursor-grabbing dark:bg-[linear-gradient(160deg,#4a4d52,#1f2124)] dark:shadow-[0_14px_30px_-8px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.25)]"
        >
          <motion.div style={{ rotate }} className="absolute inset-[7%] rounded-full bg-[repeating-conic-gradient(rgb(0_0_0/0.05)_0deg_2deg,transparent_2deg_5deg),linear-gradient(#eceef0,#dfe2e5)] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] dark:bg-[repeating-conic-gradient(rgb(255_255_255/0.05)_0deg_2deg,transparent_2deg_5deg),linear-gradient(#33363a,#292b2f)]">
            <span className="absolute left-1/2 top-[7%] h-[22%] w-1.5 -translate-x-1/2 rounded-full bg-[#e8502f]" />
          </motion.div>
        </div>
      </div>
      <div id={`${id}-panel`} aria-live="polite" className="min-h-72">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={at} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ duration: 0.22 }}>
            {now.visual}
            <h3 className="mt-6 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{now.title}</h3>
            <p className="mt-3 max-w-md text-pretty text-lg leading-relaxed text-muted-foreground">{now.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
