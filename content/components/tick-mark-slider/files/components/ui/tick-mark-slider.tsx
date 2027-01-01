"use client";

import { useId, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TickMarkSliderProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Values that get a labelled tick under the track. */
  marks?: number[];
  /** Turns a value into display text, e.g. v => `${v}%`. */
  format?: (v: number) => string;
  disabled?: boolean;
  className?: string;
}

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** A single-value slider with tick marks, a value bubble that pops while you drag, and full keyboard support. */
export default function TickMarkSlider({ label, value, onValueChange, min = 0, max = 100, step = 1, marks, format = (v) => String(v), disabled, className }: TickMarkSliderProps) {
  const track = useRef<HTMLDivElement>(null);
  const id = useId();
  const reduce = useReducedMotion();
  const pct = ((clamp(value, min, max) - min) / (max - min)) * 100;
  const snap = (v: number) => clamp(Math.round((v - min) / step) * step + min, min, max);

  const fromPointer = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r) return;
    onValueChange(snap(min + ((clientX - r.left) / r.width) * (max - min)));
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    fromPointer(e.clientX);
  };

  const onKey = (e: KeyboardEvent) => {
    if (disabled) return;
    const big = Math.max(step, (max - min) / 10);
    const next: Record<string, number> = {
      ArrowRight: value + step, ArrowUp: value + step, ArrowLeft: value - step, ArrowDown: value - step,
      PageUp: value + big, PageDown: value - big, Home: min, End: max,
    };
    if (e.key in next) {
      e.preventDefault();
      onValueChange(snap(next[e.key] as number));
    }
  };

  return (
    <div className={cn("grid w-full gap-3", disabled && "opacity-50", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span id={`${id}-label`} className="text-sm font-medium">{label}</span>
        <output htmlFor={`${id}-thumb`} className="text-sm font-semibold tabular-nums">{format(value)}</output>
      </div>
      <div
        ref={track}
        onPointerDown={onDown}
        onPointerMove={(e) => e.buttons === 1 && !disabled && fromPointer(e.clientX)}
        className={cn("group relative flex h-6 touch-none items-center", disabled ? "cursor-not-allowed" : "cursor-pointer")}
      >
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
        <div
          id={`${id}-thumb`}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={`${id}-label`}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={format(value)}
          aria-disabled={disabled || undefined}
          onKeyDown={onKey}
          className="peer absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-background shadow-md outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring/40 group-active:scale-110"
          style={{ left: `${pct}%` }}
        >
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-0.5 text-xs font-semibold text-background tabular-nums opacity-0 transition-opacity group-active:opacity-100 group-focus-within:opacity-100"
            initial={false}
            animate={reduce ? undefined : { scale: [0.9, 1] }}
            key={value}
            transition={{ duration: 0.15 }}
          >
            {format(value)}
          </motion.span>
        </div>
      </div>
      {marks && marks.length > 0 && (
        <div className="relative h-5" aria-hidden="true">
          {marks.map((m) => {
            const left = ((m - min) / (max - min)) * 100;
            return (
              <span key={m} className={cn("absolute top-0 grid -translate-x-1/2 justify-items-center gap-1 text-[11px] tabular-nums", value >= m ? "text-foreground" : "text-muted-foreground")} style={{ left: `${left}%` }}>
                <span className={cn("h-1.5 w-px", value >= m ? "bg-foreground" : "bg-border")} />
                {format(m)}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
