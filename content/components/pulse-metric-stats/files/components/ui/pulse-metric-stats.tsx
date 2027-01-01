"use client";

import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface StatItem {
  /** The number to show. */
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  /** Decimal places to show. */
  decimals?: number;
  /** Change in percent, e.g. 12.4 or -3.1. */
  trend?: number;
  /** Short context shown next to the trend, e.g. "vs last month". */
  trendLabel?: string;
  /** Optional small series drawn as a sparkline. */
  series?: number[];
  /** When true, a negative trend is good (e.g. churn, latency). */
  invertTrend?: boolean;
}

export interface PulseMetricStatsProps {
  title?: string;
  subtitle?: string;
  stats?: StatItem[];
  className?: string;
}

const DEFAULT_STATS: StatItem[] = [
  { value: 48290, label: "Monthly revenue", prefix: "$", trend: 12.4, trendLabel: "vs last month", series: [22, 26, 24, 31, 29, 35, 38, 41] },
  { value: 2847, label: "Active customers", trend: 8.1, trendLabel: "vs last month", series: [18, 19, 21, 20, 24, 25, 27, 28] },
  { value: 2.6, label: "Churn rate", suffix: "%", decimals: 1, trend: -0.8, trendLabel: "vs last month", invertTrend: true, series: [34, 32, 33, 30, 29, 28, 27, 26] },
  { value: 99.98, label: "Uptime", suffix: "%", decimals: 2, trend: 0, trendLabel: "steady", series: [30, 30, 29, 30, 30, 30, 30, 30] },
];

function format(n: number, decimals: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function CountUp({ value, decimals, run }: { value: number; decimals: number; run: boolean }) {
  const [shown, setShown] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!run) return;
    const controls = animate(0, value, {
      duration: reduce ? 0 : 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(v),
    });
    return () => controls.stop();
  }, [run, value, reduce]);

  return <>{format(run ? shown : 0, decimals)}</>;
}

function Sparkline({ series, positive }: { series: number[]; positive: boolean }) {
  const id = useId();
  const w = 120;
  const h = 36;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const pts = series.map((v, i) => [(i / (series.length - 1)) * w, h - 4 - ((v - min) / span) * (h - 8)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn("h-9 w-full", positive ? "text-emerald-500" : "text-rose-500")} aria-hidden preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.25" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function PulseMetricStats({
  title = "Business at a glance",
  subtitle = "Key numbers for the last 30 days, updated every hour.",
  stats = DEFAULT_STATS,
  className,
}: PulseMetricStatsProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const headingId = useId();

  return (
    <section ref={ref} aria-labelledby={headingId} className={cn("mx-auto w-full max-w-6xl px-4 py-12", className)}>
      <div className="mb-8">
        <h2 id={headingId} className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h2>
        {subtitle && <p className="mt-2 text-sm text-muted-foreground sm:text-base">{subtitle}</p>}
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => {
          const trend = s.trend ?? null;
          const good = trend === null || trend === 0 ? true : s.invertTrend ? trend < 0 : trend > 0;
          const Icon = trend === null || trend === 0 ? Minus : trend > 0 ? ArrowUpRight : ArrowDownRight;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
              tabIndex={0}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm transition-shadow outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <dt className="text-sm font-medium text-muted-foreground">{s.label}</dt>
              <dd className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
                {s.prefix}
                <CountUp value={s.value} decimals={s.decimals ?? 0} run={inView} />
                {s.suffix}
              </dd>
              {trend !== null && (
                <dd className="mt-2 flex items-center gap-2 text-xs">
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium tabular-nums",
                      trend === 0
                        ? "bg-muted text-muted-foreground"
                        : good
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden />
                    <span className="sr-only">{trend === 0 ? "No change" : trend > 0 ? "Up" : "Down"}</span>
                    {trend > 0 ? "+" : ""}
                    {trend}%
                  </span>
                  {s.trendLabel && <span className="text-muted-foreground">{s.trendLabel}</span>}
                </dd>
              )}
              {s.series && s.series.length > 1 && (
                <dd className="mt-4 -mx-1">
                  <Sparkline series={s.series} positive={good} />
                </dd>
              )}
            </motion.div>
          );
        })}
      </dl>
    </section>
  );
}
