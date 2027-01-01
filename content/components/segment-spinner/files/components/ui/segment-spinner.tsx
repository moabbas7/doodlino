"use client";

import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SegmentSpinnerProps {
  /** Pixel size of the whole spinner. */
  size?: number;
  /** Number of segments around the circle. */
  segments?: number;
  /** Any CSS colour; defaults to the current text colour. */
  color?: string;
  /** 0–100. When set, segments fill up to show progress instead of spinning. */
  value?: number;
  /** Seconds for one full turn. */
  speed?: number;
  label?: string;
  className?: string;
}

/** A segmented spinner: twelve bars fade round the circle, or fill up one by one when given a value. */
export default function SegmentSpinner({
  size = 24,
  segments = 12,
  color = "currentColor",
  value,
  speed = 1,
  label = "Loading",
  className,
}: SegmentSpinnerProps) {
  const reduce = useReducedMotion();
  const determinate = typeof value === "number";
  const pct = determinate ? Math.min(100, Math.max(0, value)) : 0;
  const filled = Math.round((pct / 100) * segments);
  const barW = Math.max(1.5, size * 0.085);
  const barH = size * 0.27;

  return (
    <span
      role={determinate ? "progressbar" : "status"}
      aria-label={label}
      aria-busy={determinate ? undefined : true}
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? 100 : undefined}
      aria-valuenow={determinate ? Math.round(pct) : undefined}
      className={cn("relative inline-block shrink-0", className)}
      style={{ width: size, height: size, color }}
    >
      {Array.from({ length: segments }, (_, i) => {
        const on = determinate ? i < filled : true;
        return (
          <span
            key={i}
            aria-hidden="true"
            className={cn("absolute left-1/2 top-0 rounded-full bg-current", !determinate && !reduce && "animate-[segment-fade_linear_infinite]")}
            style={{
              width: barW,
              height: barH,
              marginLeft: -barW / 2,
              transformOrigin: `50% ${size / 2}px`,
              transform: `rotate(${(360 / segments) * i}deg)`,
              opacity: determinate ? (on ? 1 : 0.15) : reduce ? 0.15 + (0.85 * i) / segments : undefined,
              animationDuration: `${speed}s`,
              animationDelay: `${-speed + (speed / segments) * i}s`,
              transition: "opacity 200ms ease",
            }}
          />
        );
      })}
      <style>{`@keyframes segment-fade{0%{opacity:1}100%{opacity:.15}}`}</style>
      {!determinate && <span className="sr-only">{label}…</span>}
    </span>
  );
}
