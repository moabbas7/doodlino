"use client";

import { motion, useReducedMotion } from "motion/react";
import { Flame, Footprints, Minus, Plus, Timer } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface ActivityMetric {
  id: string;
  label: string;
  unit: string;
  value: number;
  goal: number;
  /** Amount the goal moves per +/- press. */
  step: number;
  /** Any CSS color. Defaults to a chart token. */
  color?: string;
}

export interface ActivityDay {
  /** Short label, e.g. "Mon". */
  day: string;
  /** Progress from 0 to 1 (or above when the goal was beaten) per metric id. */
  progress: Record<string, number>;
}

export interface ActivityRingsCardProps {
  title?: string;
  /** Shown under the title, e.g. today's date. */
  subtitle?: string;
  metrics?: ActivityMetric[];
  week?: ActivityDay[];
  /** Index into week that is selected at first. */
  defaultDay?: number;
  onGoalChange?: (metricId: string, goal: number) => void;
  className?: string;
}

const DEFAULT_COLORS = ["var(--chart-5)", "var(--chart-4)", "var(--chart-3)"];
const ICONS = [Flame, Timer, Footprints];

const DEFAULT_METRICS: ActivityMetric[] = [
  { id: "move", label: "Move", unit: "kcal", value: 486, goal: 600, step: 50 },
  { id: "exercise", label: "Exercise", unit: "min", value: 34, goal: 30, step: 5 },
  { id: "steps", label: "Steps", unit: "steps", value: 7840, goal: 10000, step: 500 },
];

const DEFAULT_WEEK: ActivityDay[] = [
  { day: "Mon", progress: { move: 0.92, exercise: 1.1, steps: 0.84 } },
  { day: "Tue", progress: { move: 0.64, exercise: 0.5, steps: 0.61 } },
  { day: "Wed", progress: { move: 1.05, exercise: 1.4, steps: 1.02 } },
  { day: "Thu", progress: { move: 0.78, exercise: 0.9, steps: 0.73 } },
  { day: "Fri", progress: { move: 1.12, exercise: 1.2, steps: 1.18 } },
  { day: "Sat", progress: { move: 0.41, exercise: 0.2, steps: 0.55 } },
  { day: "Sun", progress: { move: 0.81, exercise: 1.13, steps: 0.78 } },
];

const fmt = new Intl.NumberFormat("en-US");

function Rings({ values, colors, reduce, size = 168 }: { values: number[]; colors: string[]; reduce: boolean; size?: number }) {
  const stroke = size * 0.1;
  const gap = stroke * 0.28;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" aria-hidden>
      {values.map((v, i) => {
        const r = size / 2 - stroke / 2 - i * (stroke + gap);
        const c = 2 * Math.PI * r;
        const pct = Math.min(v, 1);
        return (
          <g key={i}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors[i]} strokeOpacity={0.16} strokeWidth={stroke} />
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={colors[i]}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={c}
              initial={false}
              animate={{ strokeDashoffset: c * (1 - pct) }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 18, delay: i * 0.06 }}
            />
          </g>
        );
      })}
    </svg>
  );
}

export default function ActivityRingsCard({
  title = "Activity",
  subtitle = "Today",
  metrics = DEFAULT_METRICS,
  week = DEFAULT_WEEK,
  defaultDay,
  onGoalChange,
  className,
}: ActivityRingsCardProps) {
  const reduce = useReducedMotion() ?? false;
  const uid = useId();
  const [goals, setGoals] = useState<Record<string, number>>(() => Object.fromEntries(metrics.map((m) => [m.id, m.goal])));
  const [selected, setSelected] = useState(defaultDay ?? week.length - 1);
  const isToday = selected === week.length - 1;
  const colors = metrics.map((m, i) => m.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]);

  const goalOf = (m: ActivityMetric) => goals[m.id] ?? m.goal;
  const progressOf = (m: ActivityMetric) => (isToday ? m.value / goalOf(m) : (week[selected]?.progress[m.id] ?? 0));
  const values = metrics.map(progressOf);
  const closed = values.filter((v) => v >= 1).length;

  const changeGoal = (m: ActivityMetric, dir: 1 | -1) => {
    const next = Math.max(m.step, goalOf(m) + dir * m.step);
    setGoals((g) => ({ ...g, [m.id]: next }));
    onGoalChange?.(m.id, next);
  };

  const onDayKey = (e: React.KeyboardEvent, i: number) => {
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % week.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + week.length) % week.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = week.length - 1;
    else return;
    e.preventDefault();
    setSelected(n);
    document.getElementById(`${uid}-day-${n}`)?.focus();
  };

  return (
    <article
      aria-labelledby={`${uid}-title`}
      className={cn("w-full max-w-md rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6", className)}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 id={`${uid}-title`} className="text-lg font-semibold tracking-tight">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground">{isToday ? subtitle : week[selected]?.day}</p>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground tabular-nums">
          {closed}/{metrics.length} rings closed
        </span>
      </header>

      <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-[148px_1fr]">
        <div
          className="relative mx-auto size-36 sm:size-[148px]"
          role="img"
          aria-label={metrics.map((m, i) => `${m.label} ${Math.round(values[i] * 100)}%`).join(", ")}
        >
          <Rings values={values} colors={colors} reduce={reduce} />
        </div>

        <ul className="space-y-3">
          {metrics.map((m, i) => {
            const Icon = ICONS[i % ICONS.length];
            const goal = goalOf(m);
            const shown = isToday ? m.value : Math.round(values[i] * goal);
            return (
              <li key={m.id} className="flex items-center gap-3">
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-lg"
                  style={{ background: `color-mix(in oklab, ${colors[i]} 16%, transparent)`, color: colors[i] }}
                >
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="truncate text-sm font-semibold tabular-nums">
                    {fmt.format(shown)}
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      / {fmt.format(goal)} {m.unit}
                    </span>
                  </p>
                </div>
                <div className="flex items-center rounded-lg border border-border" role="group" aria-label={`${m.label} goal`}>
                  <button
                    type="button"
                    onClick={() => changeGoal(m, -1)}
                    disabled={goal <= m.step}
                    aria-label={`Lower ${m.label} goal`}
                    className="grid size-7 place-items-center rounded-l-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-40"
                  >
                    <Minus className="size-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => changeGoal(m, 1)}
                    aria-label={`Raise ${m.label} goal`}
                    className="grid size-7 place-items-center rounded-r-lg border-l border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <Plus className="size-3.5" aria-hidden />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-6 border-t border-border pt-4">
        <p className="mb-3 text-xs font-medium text-muted-foreground">This week</p>
        <div role="radiogroup" aria-label="Pick a day" className="grid grid-cols-7 gap-1">
          {week.map((d, i) => {
            const active = i === selected;
            const dayVals = i === week.length - 1 ? metrics.map((m) => m.value / goalOf(m)) : metrics.map((m) => d.progress[m.id] ?? 0);
            return (
              <button
                key={d.day + i}
                id={`${uid}-day-${i}`}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setSelected(i)}
                onKeyDown={(e) => onDayKey(e, i)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl py-2 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  active ? "bg-muted" : "hover:bg-muted/60",
                )}
              >
                <span className="flex h-10 items-end gap-0.5" aria-hidden>
                  {dayVals.map((v, k) => (
                    <motion.span
                      key={k}
                      className="w-1.5 rounded-full"
                      style={{ background: colors[k] }}
                      initial={false}
                      animate={{ height: `${Math.max(10, Math.min(v, 1.2) * 83)}%`, opacity: active ? 1 : 0.55 }}
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 20 }}
                    />
                  ))}
                </span>
                <span className={cn("text-[11px]", active ? "font-semibold text-foreground" : "text-muted-foreground")}>{d.day}</span>
              </button>
            );
          })}
        </div>
      </div>
    </article>
  );
}
