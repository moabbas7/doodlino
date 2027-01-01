"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface OrbitDotCounterProps {
  label: string;
  value: number;
  from?: number;
  /** Seconds for the count-up. */
  duration?: number;
  /** Seconds for one lap of the dot around the border. */
  lap?: number;
  format?: (n: number) => string;
  suffix?: string;
  icon?: ReactNode;
  /** Small line under the number, e.g. "+12% from last week". */
  hint?: ReactNode;
  className?: string;
}

const defaultFormat = (n: number) => Math.round(n).toLocaleString("en-US");

/**
 * A stat card whose number counts up the first time it scrolls into view while a glowing
 * dot runs around its border. The card's top edge carries a soft gradient highlight.
 */
export default function OrbitDotCounter({ label, value, from = 0, duration = 1.6, lap = 6, format = defaultFormat, suffix, icon, hint, className }: OrbitDotCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(from);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setShown(value);
      return;
    }
    const c = animate(from, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: setShown });
    return () => c.stop();
  }, [inView, reduce, from, value, duration]);

  return (
    <div ref={ref} className={cn("relative isolate overflow-hidden rounded-2xl border border-border bg-card p-6 text-card-foreground", className)}>
      {!reduce && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]" style={{ padding: 1, WebkitMask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)", mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)" }}>
          <div
            className="absolute left-1/2 top-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2"
            style={{ background: "conic-gradient(from 0deg, transparent 0 82%, var(--chart-2) 90%, var(--foreground) 92%, transparent 94%)", animation: `odc-spin ${lap}s linear infinite` }}
          />
        </div>
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-0 -z-10 h-24 rounded-b-full bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--chart-2)_22%,transparent),transparent_70%)]" />
      <style>{`@keyframes odc-spin { to { transform: translate(-50%, -50%) rotate(1turn) } }`}</style>

      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span className="font-medium">{label}</span>
        {icon && <span className="grid size-8 place-items-center rounded-full border border-border bg-background [&_svg]:size-4">{icon}</span>}
      </div>
      <p className="mt-4 font-display text-5xl font-semibold tracking-tight tabular-nums" aria-live="off">
        <span className="sr-only">{format(value)}{suffix}</span>
        <span aria-hidden="true">{format(shown)}{suffix && <span className="ml-1 text-2xl text-muted-foreground">{suffix}</span>}</span>
      </p>
      {hint && <p className="mt-2 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
