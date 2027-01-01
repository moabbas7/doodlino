"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface PriceHistogramSliderProps {
  /** One price for every offer. */
  prices: number[];
  /** What the prices belong to: "42 rooms". */
  noun?: string;
  min?: number;
  max?: number;
  step?: number;
  bars?: number;
  currency?: string;
  defaultValue?: [number, number];
  onValueChange?: (value: [number, number]) => void;
  className?: string;
}

/**
 * A price range with a chart of what there is to find at each price. Drag either end, move the
 * whole range by its middle, or type the numbers; the bars outside fall back and the count follows.
 */
export default function PriceHistogramSlider({ prices, noun = "results", min = 0, max, step = 5, bars = 32, currency = "USD", defaultValue, onValueChange, className }: PriceHistogramSliderProps) {
  const id = useId();
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ what: "low" | "high" | "both"; from: number; low: number; high: number } | null>(null);
  const top = max ?? Math.ceil(Math.max(...prices) / 50) * 50;
  const [[low, high], setRange] = useState<[number, number]>(defaultValue ?? [min, top]);
  const [typed, setTyped] = useState<{ end: "low" | "high"; text: string } | null>(null);

  const width = (top - min) / bars;
  const heights = Array.from({ length: bars }, (_, i) => prices.filter((p) => p >= min + i * width && (p < min + (i + 1) * width || i === bars - 1)).length);
  const most = Math.max(1, ...heights);
  const found = prices.filter((p) => p >= low && (p <= high || high === top)).length;
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency, maximumFractionDigits: 0 });
  const symbol = new Intl.NumberFormat("en-US", { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value;
  const share = (n: number) => ((n - min) / (top - min)) * 100;
  const snap = (n: number) => Math.min(top, Math.max(min, Math.round(n / step) * step));

  const set = (a: number, b: number) => {
    const next: [number, number] = [Math.min(snap(a), snap(b) - step), Math.max(snap(b), snap(a) + step)];
    next[0] = Math.max(min, next[0]);
    next[1] = Math.min(top, next[1]);
    if (next[0] === low && next[1] === high) return;
    setRange(next);
    onValueChange?.(next);
  };
  const at = (e: PointerEvent) => {
    const q = rail.current!.getBoundingClientRect();
    return min + ((e.clientX - q.left) / q.width) * (top - min);
  };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    const p = at(e), near = (top - min) * 0.05;
    const what = p > low + near && p < high - near ? "both" : Math.abs(p - low) < Math.abs(p - high) || p < low ? "low" : "high";
    drag.current = { what, from: p, low, high };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (what === "low") set(Math.min(p, high - step), high);
    if (what === "high") set(low, Math.max(p, low + step));
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = at(e);
    if (d.what === "low") return set(Math.min(p, high - step), high);
    if (d.what === "high") return set(low, Math.max(p, low + step));
    const by = Math.max(min - d.low, Math.min(top - d.high, p - d.from));
    set(d.low + by, d.high + by);
  };
  const key = (end: "low" | "high") => (e: KeyboardEvent) => {
    const now = end === "low" ? low : high;
    const to = { ArrowLeft: now - step, ArrowDown: now - step, ArrowRight: now + step, ArrowUp: now + step, PageDown: now - step * 5, PageUp: now + step * 5, Home: end === "low" ? min : low + step, End: end === "low" ? high - step : top }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (end === "low") set(Math.min(to, high - step), high);
    else set(low, Math.max(to, low + step));
  };
  const take = () => {
    const n = Number(typed?.text.replace(/[^\d.]/g, ""));
    if (typed && typed.text.trim() && Number.isFinite(n)) {
      if (typed.end === "low") set(Math.min(n, high - step), high);
      else set(low, Math.max(n, low + step));
    }
    setTyped(null);
  };

  // Shows the count rolling to its new number.
  const [shown, setShown] = useState(found);
  useEffect(() => {
    if (shown === found) return;
    const t = window.setTimeout(() => setShown((n) => n + Math.sign(found - n) * Math.ceil(Math.abs(found - n) / 4)), 28);
    return () => window.clearTimeout(t);
  }, [shown, found]);

  return (
    <div role="group" aria-label="Price range" className={cn("w-full max-w-md", className)}>
      <div onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} className="cursor-pointer touch-pan-y select-none px-3.5 pb-3.5">
        <div ref={rail} className="relative">
          <div aria-hidden="true" className="flex h-28 items-end gap-0.5">
            {heights.map((n, i) => {
              const mid = min + (i + 0.5) * width;
              const on = mid >= low && mid <= high;
              return <span key={i} className={cn("flex-1 origin-bottom rounded-t-[3px] transition-[background-color,scale] duration-300 motion-reduce:transition-none", on ? "bg-foreground" : "scale-y-[0.82] bg-foreground/15")} style={{ height: n ? `${8 + (n / most) * 92}%` : 2 }} />;
            })}
          </div>
          <div className="h-1 rounded-full bg-foreground/15">
            <div className="h-full bg-foreground" style={{ marginLeft: `${share(low)}%`, width: `${share(high) - share(low)}%` }} />
          </div>
          {(["low", "high"] as const).map((end) => (
            <div
              key={end}
              role="slider"
              tabIndex={0}
              aria-label={end === "low" ? "Lowest price" : "Highest price"}
              aria-valuemin={end === "low" ? min : low + step}
              aria-valuemax={end === "low" ? high - step : top}
              aria-valuenow={end === "low" ? low : high}
              aria-valuetext={money(end === "low" ? low : high)}
              onKeyDown={key(end)}
              style={{ left: `${share(end === "low" ? low : high)}%` }}
              className="absolute -bottom-3 size-7 -translate-x-1/2 cursor-grab rounded-full border-[7px] border-foreground bg-background shadow-md transition-[scale] hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/50 active:scale-95 active:cursor-grabbing"
            />
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {(["low", "high"] as const).map((end) => {
          const now = end === "low" ? low : high;
          return (
            <label key={end} htmlFor={`${id}-${end}`} className="rounded-xl border bg-background px-4 py-2.5 focus-within:ring-2 focus-within:ring-ring">
              <span className="block text-xs text-muted-foreground">{end === "low" ? "From" : now === top ? "To, or more" : "To"}</span>
              <span className="flex gap-1 font-medium tabular-nums">
                <span aria-hidden="true">{symbol}</span>
                <input
                id={`${id}-${end}`}
                inputMode="numeric"
                value={typed?.end === end ? typed.text : now}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => setTyped({ end, text: e.target.value })}
                onBlur={take}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                className="w-full min-w-0 bg-transparent outline-none"
                />
              </span>
            </label>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        <span aria-hidden="true">
          <span className="font-semibold tabular-nums text-foreground">{shown}</span> of {prices.length} {noun} in this range
        </span>
        <span role="status" className="sr-only">
          {found} {noun}
        </span>
      </p>
    </div>
  );
}
