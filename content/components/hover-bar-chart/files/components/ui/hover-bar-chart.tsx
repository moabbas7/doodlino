"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface BarDatum {
  label: string;
  value: number;
}

export interface HoverBarChartProps {
  title: string;
  data: BarDatum[];
  /** Formats values for the axis, total and tooltip. */
  format?: (v: number) => string;
  /** Bar colour (any CSS colour). */
  color?: string;
  height?: number;
  className?: string;
}

const nice = (max: number) => {
  if (max <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(max));
  const m = max / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
};

/**
 * A bar chart whose bars grow in when it scrolls into view. Hovering or focusing a bar
 * lifts it, dims the rest and shows its value; the header swaps to that bar's figures.
 */
export default function HoverBarChart({ title, data, format = (v) => v.toLocaleString(), color = "#6366f1", height = 220, className }: HoverBarChartProps) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const top = useMemo(() => nice(Math.max(...data.map((d) => d.value), 0)), [data]);
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => top * f);
  const total = data.reduce((a, d) => a + d.value, 0);
  const shown = hover === null ? null : data[hover];

  return (
    <figure className={cn("w-full rounded-2xl border bg-card p-5 text-card-foreground", className)}>
      <figcaption className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{shown ? shown.label : title}</p>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={shown ? shown.label : "total"}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="text-2xl font-semibold tabular-nums tracking-tight"
            >
              {format(shown ? shown.value : total)}
            </motion.p>
          </AnimatePresence>
        </div>
        <p className="text-xs text-muted-foreground">{shown ? `${Math.round((shown.value / (total || 1)) * 100)}% of total` : "Total"}</p>
      </figcaption>

      <div className="mt-5 flex gap-3">
        <div className="flex flex-col justify-between pb-6 text-right text-[11px] tabular-nums text-muted-foreground" style={{ height }} aria-hidden="true">
          {ticks.map((t) => <span key={t} className="-translate-y-1/2 leading-none">{format(t)}</span>)}
        </div>
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between" style={{ height: height - 24 }} aria-hidden="true">
            {ticks.map((t) => <span key={t} className="h-px w-full bg-border" />)}
          </div>
          <div role="list" aria-label={title} className="relative flex items-end gap-[3%]" style={{ height: height - 24 }} onMouseLeave={() => setHover(null)}>
            {data.map((d, i) => {
              const dim = hover !== null && hover !== i;
              return (
                <div key={d.label} role="listitem" className="relative flex h-full flex-1 items-end">
                  <motion.button
                    type="button"
                    aria-label={`${d.label}: ${format(d.value)}`}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    initial={reduce ? false : { scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: i * 0.05 }}
                    style={{ height: `${(d.value / top) * 100}%`, background: color, transformOrigin: "bottom" }}
                    className={cn("w-full rounded-t-md transition-[opacity,filter] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", dim && "opacity-35", hover === i && "brightness-110")}
                  />
                  <AnimatePresence>
                    {hover === i && (
                      <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background"
                        style={{ bottom: `calc(${(d.value / top) * 100}% + 8px)` }}
                        aria-hidden="true"
                      >
                        {format(d.value)}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-[3%] text-center text-[11px] text-muted-foreground" aria-hidden="true">
            {data.map((d, i) => <span key={d.label} className={cn("flex-1 truncate transition-colors", hover === i && "font-medium text-foreground")}>{d.label}</span>)}
          </div>
        </div>
      </div>
    </figure>
  );
}
