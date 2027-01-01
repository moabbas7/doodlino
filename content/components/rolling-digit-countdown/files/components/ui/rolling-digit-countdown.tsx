"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface RollingDigitCountdownProps {
  /** When the countdown ends: a Date or an ISO string with its time zone, e.g. "2027-01-01T00:00:00+05:00". */
  target: Date | string;
  /** Label read by screen readers and shown above, e.g. "Launch in". */
  label?: string;
  /** Shown when the time is up. */
  doneText?: string;
  onComplete?: () => void;
  className?: string;
}

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

function Digit({ d, reduce }: { d: string; reduce: boolean | null }) {
  return (
    <span className="relative inline-grid h-[1.15em] w-[0.68em] overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={d}
          initial={reduce ? false : { y: "-100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? undefined : { y: "100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
          className="col-start-1 row-start-1 text-center"
        >
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * A countdown to a moment in time whose digits roll as they change. It recomputes from the
 * clock every tick, so it never drifts, and it clears its timer when unmounted.
 */
export default function RollingDigitCountdown({ target, label = "Starts in", doneText = "It's live", onComplete, className }: RollingDigitCountdownProps) {
  const end = typeof target === "string" ? new Date(target).getTime() : target.getTime();
  const [now, setNow] = useState<number | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const n = Date.now();
      setNow(n);
      if (n < end) t = setTimeout(tick, 1000 - (n % 1000) + 5);
    };
    tick();
    return () => clearTimeout(t);
  }, [end]);

  const left = now === null ? null : end - now;
  useEffect(() => {
    if (left !== null && left <= 0) onComplete?.();
  }, [left, onComplete]);

  const p = parts(left ?? 0);
  const units: [string, number][] = [["days", p.days], ["hours", p.hours], ["minutes", p.minutes], ["seconds", p.seconds]];
  const spoken = `${p.days} days, ${p.hours} hours, ${p.minutes} minutes`;

  return (
    <div role="timer" aria-label={label} className={cn("grid justify-items-center gap-4", className)}>
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">{left !== null && left <= 0 ? doneText : label}</p>
      <div className="flex items-start gap-2 sm:gap-4" aria-hidden="true">
        {units.map(([name, v], i) => (
          <div key={name} className="flex items-start gap-2 sm:gap-4">
            <div className="grid justify-items-center gap-2">
              <div className="flex rounded-2xl border border-border bg-card px-3 py-2 font-display text-4xl font-semibold tabular-nums tracking-tight shadow-sm sm:px-4 sm:text-6xl">
                {(now === null ? "--" : String(v).padStart(2, "0")).split("").map((d, k) => <Digit key={k} d={d} reduce={reduce} />)}
              </div>
              <span className="text-xs text-muted-foreground">{name}</span>
            </div>
            {i < units.length - 1 && <span className="pt-3 font-display text-3xl text-muted-foreground sm:pt-5 sm:text-5xl">:</span>}
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{now === null ? "" : left! <= 0 ? doneText : spoken}</p>
    </div>
  );
}
