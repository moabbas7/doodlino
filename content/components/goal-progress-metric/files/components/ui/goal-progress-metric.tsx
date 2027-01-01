"use client";

import { useEffect, useId, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GoalMetric {
  label: string;
  value: number;
  /** Goal for the period; drives the progress bar. */
  target: number;
  /** Recent values, oldest first, for the chart. */
  series: number[];
  /** Change versus the last period, as a fraction (0.12 = +12%). */
  trend?: number;
  format?: "number" | "currency" | "percent";
  /** For currency. */
  currency?: string;
  /** Set when a lower number is better (e.g. churn), so a fall reads as good news. */
  lowerIsBetter?: boolean;
}

export interface GoalProgressMetricProps {
  metrics?: GoalMetric[];
  period?: string;
  className?: string;
}

const DEFAULT_METRICS: GoalMetric[] = [
  { label: "Monthly recurring revenue", value: 48250, target: 60000, format: "currency", currency: "USD", trend: 0.124, series: [31, 33, 32, 36, 38, 37, 41, 43, 42, 45, 46, 48.25] },
  { label: "Active teams", value: 1284, target: 1500, trend: 0.061, series: [980, 1010, 1040, 1032, 1090, 1120, 1150, 1170, 1200, 1230, 1260, 1284] },
  { label: "Monthly churn", value: 0.021, target: 0.015, format: "percent", trend: -0.18, lowerIsBetter: true, series: [3.4, 3.1, 3.2, 2.9, 2.8, 2.7, 2.6, 2.5, 2.4, 2.3, 2.2, 2.1] },
];

function formatValue(v: number, m: GoalMetric) {
  if (m.format === "currency") return new Intl.NumberFormat("en-US", { style: "currency", currency: m.currency ?? "USD", maximumFractionDigits: 0 }).format(v);
  if (m.format === "percent") return new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(v);
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(v);
}

function Rolling({ metric }: { metric: GoalMetric }) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? metric.value : 0);
  useEffect(() => {
    if (reduce) {
      setV(metric.value);
      return;
    }
    const c = animate(0, metric.value, { duration: 1.1, ease: [0.16, 1, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [metric.value, reduce]);
  return <>{formatValue(v, metric)}</>;
}

function Area({ values, label }: { values: number[]; label: string }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const w = 240;
  const h = 64;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / Math.max(values.length - 1, 1)) * w, h - 6 - ((v - min) / span) * (h - 14)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={label} className="h-16 w-full overflow-visible text-foreground">
      <defs>
        <linearGradient id={`g${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d={`${line} L${w} ${h} L0 ${h} Z`} fill={`url(#g${id})`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} />
      <motion.path d={line} fill="none" stroke="currentColor" strokeWidth="1.75" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }} />
      {last && <circle cx={last[0]} cy={last[1]} r="3" className="fill-background stroke-foreground" strokeWidth="1.75" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

/** KPI cards: a big figure that counts up, the trend, a small area chart and progress toward the period's goal. */
export default function GoalProgressMetric({ metrics = DEFAULT_METRICS, period = "This quarter", className }: GoalProgressMetricProps) {
  const reduce = useReducedMotion();
  return (
    <section aria-label={`Key metrics, ${period}`} className={cn("grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {metrics.map((m, i) => {
        const progress = m.lowerIsBetter ? Math.min(m.target / Math.max(m.value, 1e-9), 1) : Math.min(m.value / Math.max(m.target, 1e-9), 1);
        const good = m.trend === undefined ? null : m.lowerIsBetter ? m.trend < 0 : m.trend > 0;
        const Arrow = (m.trend ?? 0) < 0 ? TrendingDown : TrendingUp;
        return (
          <motion.article
            key={m.label}
            className="grid gap-4 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <header className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-medium text-muted-foreground">{m.label}</h3>
              {m.trend !== undefined && (
                <span className={cn("inline-flex flex-none items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums", good ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-destructive/10 text-destructive")}>
                  <Arrow className="size-3" aria-hidden="true" />
                  {m.trend > 0 ? "+" : ""}
                  {(m.trend * 100).toFixed(1)}%
                  <span className="sr-only"> versus last period, {good ? "better" : "worse"}</span>
                </span>
              )}
            </header>
            <p className="text-3xl font-semibold tracking-tight tabular-nums" aria-live="off">
              <Rolling metric={m} />
            </p>
            <Area values={m.series} label={`${m.label} over the last ${m.series.length} periods`} />
            <div className="grid gap-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Goal {formatValue(m.target, m)}</span>
                <span className="font-medium text-foreground tabular-nums">{Math.round(progress * 100)}%</span>
              </div>
              <div role="progressbar" aria-label={`${m.label} progress to goal`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} className="h-2 overflow-hidden rounded-full bg-muted">
                <motion.div className="h-full origin-left rounded-full bg-primary" initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: progress }} transition={{ duration: 1, delay: 0.2 + i * 0.08, ease: [0.16, 1, 0.3, 1] }} />
              </div>
            </div>
          </motion.article>
        );
      })}
    </section>
  );
}
