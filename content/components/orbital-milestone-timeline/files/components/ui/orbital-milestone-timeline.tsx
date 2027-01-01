"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, Link2, X } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export type OrbitStatus = "completed" | "in-progress" | "pending";

export interface OrbitEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  status?: OrbitStatus;
  /** 0 to 100, drawn as a small meter in the detail card. */
  progress?: number;
  /** Ids of events that connect to this one. */
  related?: string[];
}

export interface OrbitalMilestoneTimelineProps {
  events?: OrbitEvent[];
  title?: string;
  /** Seconds for one full turn of the orbit. */
  speed?: number;
  defaultActiveId?: string | null;
  onSelect?: (event: OrbitEvent | null) => void;
  className?: string;
}

const DEFAULT_EVENTS: OrbitEvent[] = [
  { id: "plan", date: "Jan 2026", title: "Planning", description: "Scope, success metrics and a staffing plan signed off by the steering group.", status: "completed", progress: 100, related: ["design"] },
  { id: "design", date: "Feb 2026", title: "Design", description: "Interface system, flows and 40 validated prototypes tested with real users.", status: "completed", progress: 100, related: ["plan", "build"] },
  { id: "build", date: "Mar 2026", title: "Build", description: "Core services and the web client, shipped behind flags in two-week slices.", status: "in-progress", progress: 68, related: ["design", "test"] },
  { id: "test", date: "Apr 2026", title: "Testing", description: "Load tests at 3x peak traffic, an external security audit and a closed beta.", status: "in-progress", progress: 32, related: ["build", "launch"] },
  { id: "launch", date: "May 2026", title: "Launch", description: "Public release in three regions with a staged rollout and live status page.", status: "pending", progress: 0, related: ["test", "scale"] },
  { id: "scale", date: "Jul 2026", title: "Scale", description: "Self-serve onboarding, usage-based billing and the first partner integrations.", status: "pending", progress: 0, related: ["launch"] },
];

const STATUS_LABEL: Record<OrbitStatus, string> = {
  completed: "Completed",
  "in-progress": "In progress",
  pending: "Planned",
};

/** Milestones orbiting a glowing core. Pick one to stop the orbit, read its details and see linked milestones light up. */
export default function OrbitalMilestoneTimeline({
  events = DEFAULT_EVENTS,
  title = "Product roadmap",
  speed = 60,
  defaultActiveId = null,
  onSelect,
  className,
}: OrbitalMilestoneTimelineProps) {
  const [activeId, setActiveId] = useState<string | null>(defaultActiveId);
  const reduce = useReducedMotion();
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = events.find((e) => e.id === activeId) ?? null;
  const related = new Set(active?.related ?? []);
  const n = events.length;
  const paused = active !== null || !!reduce;

  const select = (e: OrbitEvent | null) => {
    setActiveId(e?.id ?? null);
    onSelect?.(e);
  };

  const onKey = (ev: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let t = -1;
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") t = (i + 1) % n;
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") t = (i - 1 + n) % n;
    else if (ev.key === "Escape") {
      select(null);
      return;
    }
    if (t < 0) return;
    ev.preventDefault();
    refs.current[t]?.focus();
    select(events[t]);
  };

  const spin = {
    animationName: "orbit-spin",
    animationDuration: `${speed}s`,
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    animationPlayState: paused ? "paused" : "running",
  } as const;
  const counter = { ...spin, animationDirection: "reverse" } as const;

  return (
    <section
      aria-labelledby={`${base}-t`}
      className={cn("relative w-full overflow-hidden rounded-3xl border border-border bg-card p-5 text-card-foreground sm:p-8", className)}
    >
      <style>{`@keyframes orbit-spin{to{transform:rotate(360deg)}}`}</style>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Timeline</p>
          <h2 id={`${base}-t`} className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
            {title}
          </h2>
        </div>
        <ul className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          {(Object.keys(STATUS_LABEL) as OrbitStatus[]).map((s) => (
            <li key={s} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", dotClass(s))} aria-hidden />
              {STATUS_LABEL[s]}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Orbit */}
        <div className="relative mx-auto aspect-square w-full max-w-[480px]">
          <div className="absolute inset-[8%] rounded-full border border-dashed border-border" aria-hidden />
          <div className="absolute inset-[24%] rounded-full border border-border/60" aria-hidden />
          <button
            type="button"
            onClick={() => select(null)}
            aria-label="Clear selection"
            className="absolute top-1/2 left-1/2 flex size-[18%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="absolute inset-0 rounded-full bg-primary/15 blur-xl" aria-hidden />
            {!reduce && (
              <motion.span
                className="absolute inset-0 rounded-full border border-primary/40"
                animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
                aria-hidden
              />
            )}
            <span className="relative size-[70%] rounded-full bg-gradient-to-br from-primary to-primary/60 shadow-lg" aria-hidden />
          </button>

          <ol className="absolute inset-0 rounded-full" style={spin} aria-label="Milestones">
            {events.map((e, i) => {
              const a = (i / n) * Math.PI * 2 - Math.PI / 2;
              const x = 50 + 42 * Math.cos(a);
              const y = 50 + 42 * Math.sin(a);
              const isActive = e.id === activeId;
              const isRelated = related.has(e.id);
              const dim = active && !isActive && !isRelated;
              return (
                <li key={e.id} className="absolute size-0" style={{ left: `${x}%`, top: `${y}%` }}>
                  <div style={counter} className="relative">
                    <button
                      ref={(el) => {
                        refs.current[i] = el;
                      }}
                      type="button"
                      onClick={() => select(isActive ? null : e)}
                      onKeyDown={(ev) => onKey(ev, i)}
                      aria-pressed={isActive}
                      aria-label={`${e.title}, ${e.date}, ${STATUS_LABEL[e.status ?? "pending"]}`}
                      className={cn(
                        "group absolute top-0 left-0 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-xl p-1 outline-none transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-ring",
                        dim && "opacity-35",
                      )}
                    >
                      <span
                        className={cn(
                          "relative flex size-9 items-center justify-center rounded-full border-2 bg-card text-xs font-semibold shadow-sm transition-all duration-300 sm:size-11",
                          isActive ? "scale-125 border-primary bg-primary text-primary-foreground" : isRelated ? "border-primary text-foreground" : "border-border text-muted-foreground group-hover:border-primary/60",
                        )}
                      >
                        {isRelated && !reduce && (
                          <motion.span
                            className="absolute inset-0 rounded-full border-2 border-primary"
                            animate={{ scale: [1, 1.5], opacity: [0.7, 0] }}
                            transition={{ duration: 1.4, repeat: Infinity }}
                            aria-hidden
                          />
                        )}
                        {String(i + 1).padStart(2, "0")}
                        <span className={cn("absolute -top-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-card", dotClass(e.status ?? "pending"))} aria-hidden />
                      </span>
                      <span className="hidden text-[11px] font-medium whitespace-nowrap text-foreground sm:block">{e.title}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Detail */}
        <div className="min-h-56" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {active ? (
              <motion.article
                key={active.id}
                initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="relative rounded-2xl border border-border bg-background p-5 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => select(null)}
                  aria-label="Close details"
                  className="absolute top-3 right-3 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <X className="size-4" aria-hidden />
                </button>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-xs font-medium">
                  <span className={cn("size-1.5 rounded-full", dotClass(active.status ?? "pending"))} aria-hidden />
                  {STATUS_LABEL[active.status ?? "pending"]}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{active.title}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="size-3.5" aria-hidden />
                  <time>{active.date}</time>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{active.description}</p>
                {typeof active.progress === "number" && (
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium tabular-nums">{active.progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={active.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${active.title} progress`}>
                      <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${active.progress}%` }} transition={{ duration: reduce ? 0 : 0.6 }} />
                    </div>
                  </div>
                )}
                {!!active.related?.length && (
                  <div className="mt-4 border-t border-border pt-4">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <Link2 className="size-3.5" aria-hidden /> Connected milestones
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {active.related.map((rid) => {
                        const r = events.find((e) => e.id === rid);
                        if (!r) return null;
                        return (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => select(r)}
                            className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                          >
                            {r.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.article>
            ) : (
              <motion.ol
                key="list"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative space-y-4 border-l border-border pl-5"
                aria-label="All milestones"
              >
                {events.map((e) => (
                  <li key={e.id} className="relative">
                    <span className={cn("absolute top-1.5 -left-[25px] size-2.5 rounded-full ring-4 ring-card", dotClass(e.status ?? "pending"))} aria-hidden />
                    <button
                      type="button"
                      onClick={() => select(e)}
                      className="block w-full rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <time className="text-xs text-muted-foreground">{e.date}</time>
                      <span className="block text-sm font-medium hover:underline">{e.title}</span>
                    </button>
                  </li>
                ))}
              </motion.ol>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function dotClass(s: OrbitStatus) {
  return s === "completed" ? "bg-emerald-500" : s === "in-progress" ? "bg-amber-500" : "bg-muted-foreground/50";
}
