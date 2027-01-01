"use client";

import { motion, useReducedMotion } from "motion/react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface LineSeries {
  key: string;
  label: string;
  /** Any CSS color. Theme chart tokens work well, e.g. "var(--chart-2)". */
  color: string;
}

export type LinePoint = { label: string } & Record<string, number | string>;

export interface PulseLineChartProps {
  title?: string;
  description?: string;
  data?: LinePoint[];
  series?: LineSeries[];
  /** Formats values on the axis and in the tooltip. */
  format?: (value: number) => string;
  height?: number;
  className?: string;
}

const DEFAULT_DATA: LinePoint[] = [
  { label: "Jan", visitors: 18400, returning: 7200 },
  { label: "Feb", visitors: 21200, returning: 8100 },
  { label: "Mar", visitors: 19800, returning: 9400 },
  { label: "Apr", visitors: 24600, returning: 9900 },
  { label: "May", visitors: 28900, returning: 11800 },
  { label: "Jun", visitors: 27300, returning: 13200 },
  { label: "Jul", visitors: 31800, returning: 14100 },
  { label: "Aug", visitors: 35200, returning: 13700 },
  { label: "Sep", visitors: 33400, returning: 16300 },
  { label: "Oct", visitors: 38700, returning: 18200 },
  { label: "Nov", visitors: 42100, returning: 20400 },
  { label: "Dec", visitors: 46800, returning: 22900 },
];

const DEFAULT_SERIES: LineSeries[] = [
  { key: "visitors", label: "Visitors", color: "var(--chart-2)" },
  { key: "returning", label: "Returning", color: "var(--chart-4)" },
];

const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

function niceMax(v: number) {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
}

/** Smooth path through points (monotone-ish cubic). */
function smoothPath(pts: [number, number][]) {
  if (!pts.length) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x1 - x0) / 2;
    d += ` C${x0 + mx},${y0} ${x1 - mx},${y1} ${x1},${y1}`;
  }
  return d;
}

export default function PulseLineChart({
  title = "Website traffic",
  description = "January to December 2025",
  data = DEFAULT_DATA,
  series = DEFAULT_SERIES,
  format = compact,
  height = 300,
  className,
}: PulseLineChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const reduce = useReducedMotion();
  const gradId = useId().replace(/:/g, "");

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(240, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pad = { top: 16, right: 12, bottom: 28, left: 44 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const visible = series.filter((s) => !hidden.includes(s.key));

  const max = useMemo(() => {
    let m = 0;
    for (const row of data) for (const s of visible) m = Math.max(m, Number(row[s.key]) || 0);
    return niceMax(m);
  }, [data, visible]);

  const x = (i: number) => pad.left + (data.length < 2 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => pad.top + innerH - (v / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const labelEvery = Math.ceil(data.length / Math.max(2, Math.floor(innerW / 56)));

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = ((e.clientX - rect.left) / rect.width) * innerW;
    const i = Math.round((rel / innerW) * (data.length - 1));
    setActive(Math.min(data.length - 1, Math.max(0, i)));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const step = e.key === "ArrowRight" ? 1 : -1;
      setActive((a) => Math.min(data.length - 1, Math.max(0, (a ?? (step > 0 ? -1 : data.length)) + step)));
    } else if (e.key === "Escape") setActive(null);
  };

  const first = series[0];
  const firstVal = Number(data[0]?.[first?.key ?? ""]) || 0;
  const lastVal = Number(data[data.length - 1]?.[first?.key ?? ""]) || 0;
  const change = firstVal ? ((lastVal - firstVal) / firstVal) * 100 : 0;
  const row = active !== null ? data[active] : null;
  const tipLeft = active !== null ? x(active) : 0;
  const tipFlip = tipLeft > width * 0.6;

  return (
    <figure className={cn("w-full max-w-3xl rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6", className)}>
      <figcaption className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold">{title}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        </div>
        {first && (
          <div className="text-right">
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{format(lastVal)}</p>
            <p
              className={cn(
                "inline-flex items-center gap-1 text-xs font-medium",
                change >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive",
              )}
            >
              {change >= 0 ? <TrendingUp className="size-3.5" aria-hidden /> : <TrendingDown className="size-3.5" aria-hidden />}
              {change >= 0 ? "+" : ""}
              {change.toFixed(1)}% {first.label.toLowerCase()}
            </p>
          </div>
        )}
      </figcaption>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Toggle series">
        {series.map((s) => {
          const on = !hidden.includes(s.key);
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={on}
              onClick={() =>
                setHidden((h) => (h.includes(s.key) ? h.filter((k) => k !== s.key) : visible.length > 1 ? [...h, s.key] : h))
              }
              className={cn(
                "inline-flex h-8 items-center gap-2 rounded-full border border-border px-3 text-xs font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                on ? "bg-background" : "bg-transparent text-muted-foreground opacity-60",
              )}
            >
              <span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
              {s.label}
            </button>
          );
        })}
      </div>

      <div
        ref={wrapRef}
        tabIndex={0}
        role="application"
        aria-label={`${title}. Use left and right arrow keys to read each point.`}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        className="relative mt-4 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block h-auto max-w-full" aria-hidden>
          <defs>
            {visible.map((s) => (
              <linearGradient key={s.key} id={`${gradId}-${s.key}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>

          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} className="stroke-border" strokeDasharray="3 4" />
              <text x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
                {format(t)}
              </text>
            </g>
          ))}

          {data.map((d, i) =>
            i % labelEvery === 0 ? (
              <text key={d.label} x={x(i)} y={height - 8} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                {d.label}
              </text>
            ) : null,
          )}

          {visible.map((s, si) => {
            const pts = data.map((d, i) => [x(i), y(Number(d[s.key]) || 0)] as [number, number]);
            const line = smoothPath(pts);
            const area = `${line} L${x(data.length - 1)},${pad.top + innerH} L${x(0)},${pad.top + innerH} Z`;
            return (
              <g key={s.key}>
                <motion.path
                  d={area}
                  fill={`url(#${gradId}-${s.key})`}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.4 + si * 0.15 }}
                />
                <motion.path
                  d={line}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2.25}
                  strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.2, delay: si * 0.15, ease: [0.22, 1, 0.36, 1] }}
                />
              </g>
            );
          })}

          {active !== null && (
            <g>
              <line x1={x(active)} x2={x(active)} y1={pad.top} y2={pad.top + innerH} className="stroke-foreground/25" />
              {visible.map((s) => (
                <g key={s.key}>
                  <circle cx={x(active)} cy={y(Number(data[active][s.key]) || 0)} r={9} fill={s.color} opacity={0.18}>
                    {!reduce && <animate attributeName="r" values="6;11;6" dur="1.6s" repeatCount="indefinite" />}
                  </circle>
                  <circle
                    cx={x(active)}
                    cy={y(Number(data[active][s.key]) || 0)}
                    r={4.5}
                    fill={s.color}
                    className="stroke-card"
                    strokeWidth={2}
                  />
                </g>
              ))}
            </g>
          )}

          <rect
            x={pad.left}
            y={pad.top}
            width={Math.max(0, innerW)}
            height={Math.max(0, innerH)}
            fill="transparent"
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setActive(null)}
          />
        </svg>

        {row && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 min-w-36 rounded-xl border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg"
            style={tipFlip ? { right: width - tipLeft + 12 } : { left: tipLeft + 12 }}
          >
            <p className="mb-1.5 font-semibold">{row.label}</p>
            {visible.map((s) => (
              <p key={s.key} className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
                  {s.label}
                </span>
                <span className="font-semibold tabular-nums">{format(Number(row[s.key]) || 0)}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </figure>
  );
}
