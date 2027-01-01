"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

export function DualRangeSlider({
  min = 0,
  max = 100,
  step = 1,
  value,
  onChange,
  format = (v) => String(v),
  label = "Range",
  className,
}: {
  min?: number;
  max?: number;
  step?: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  format?: (v: number) => string;
  label?: string;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const snap = (v: number) => Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min));

  function place(current: [number, number], i: 0 | 1, v: number): [number, number] {
    const next: [number, number] = [current[0], current[1]];
    next[i] = i === 0 ? Math.min(v, current[1]) : Math.max(v, current[0]);
    return next;
  }

  function fromPointer(clientX: number) {
    const r = track.current!.getBoundingClientRect();
    return snap(min + ((clientX - r.left) / r.width) * (max - min));
  }

  function onPointerDown(e: React.PointerEvent) {
    const v = fromPointer(e.clientX);
    const i: 0 | 1 = Math.abs(v - value[0]) <= Math.abs(v - value[1]) ? 0 : 1;
    let live = place(value, i, v);
    onChange(live);
    const move = (ev: PointerEvent) => {
      live = place(live, i, fromPointer(ev.clientX));
      onChange(live);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function onKey(i: 0 | 1, e: React.KeyboardEvent) {
    const big = (max - min) / 10;
    const map: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big };
    let v: number | null = null;
    if (e.key in map) v = snap(value[i] + map[e.key]);
    if (e.key === "Home") v = min;
    if (e.key === "End") v = max;
    if (v === null) return;
    e.preventDefault();
    onChange(place(value, i, v));
  }

  return (
    <div className={cn("w-full max-w-md select-none", className)}>
      <div className="mb-4 flex items-baseline justify-between">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm text-muted-foreground tabular-nums">
          {format(value[0])} – {format(value[1])}
        </span>
      </div>
      <div ref={track} className="relative h-6 touch-none" onPointerDown={onPointerDown}>
        <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-muted" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-foreground"
          style={{ left: `${pct(value[0])}%`, width: `${pct(value[1]) - pct(value[0])}%` }}
        />
        {([0, 1] as const).map((i) => (
          <div
            key={i}
            role="slider"
            tabIndex={0}
            aria-label={i === 0 ? "Minimum" : "Maximum"}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value[i]}
            aria-valuetext={format(value[i])}
            onKeyDown={(e) => onKey(i, e)}
            className="group absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-foreground bg-background shadow outline-none focus-visible:ring-4 focus-visible:ring-ring/25 active:cursor-grabbing"
            style={{ left: `${pct(value[i])}%` }}
          >
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 scale-90 rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-background opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
              {format(value[i])}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DualRangeSlider;
