"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SetupStep {
  id: string;
  title: string;
  /** Shown while the step runs. */
  working: string;
  /** Shown once it is done. */
  done: string;
}

export interface SetupStepsCardProps {
  title?: string;
  steps: SetupStep[];
  /** Index of the step that is running; steps before it are done. Leave out to run the built-in demo timing. */
  current?: number;
  /** Seconds per step in demo mode. */
  stepSeconds?: number;
  onComplete?: () => void;
  className?: string;
}

/**
 * An onboarding card that walks through setup steps: each shows a ring loader while it runs,
 * then a check and its result. Controlled with `current`, or plays on its own for demos.
 */
export default function SetupStepsCard({ title = "Setting up your workspace", steps, current, stepSeconds = 1.8, onComplete, className }: SetupStepsCardProps) {
  const [auto, setAuto] = useState(0);
  const reduce = useReducedMotion();
  const titleId = useId();
  const active = current ?? auto;
  const finished = active >= steps.length;
  const pct = Math.round((Math.min(active, steps.length) / steps.length) * 100);

  useEffect(() => {
    if (current !== undefined || finished) return;
    const t = setTimeout(() => setAuto((a) => a + 1), stepSeconds * 1000);
    return () => clearTimeout(t);
  }, [current, finished, auto, stepSeconds]);

  useEffect(() => {
    if (finished) onComplete?.();
  }, [finished, onComplete]);

  return (
    <section aria-labelledby={titleId} className={cn("w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-sm", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={titleId} className="font-semibold tracking-tight">{finished ? "You're all set" : title}</h2>
        <span className="text-sm text-muted-foreground tabular-nums">{pct}%</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <motion.div className="h-full rounded-full bg-primary" initial={false} animate={{ width: `${pct}%` }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 }} />
      </div>
      <ol className="mt-6 grid gap-1">
        {steps.map((s, i) => {
          const state = i < active ? "done" : i === active ? "running" : "waiting";
          return (
            <li key={s.id} className={cn("flex gap-4 rounded-2xl p-3 transition-colors", state === "running" && "bg-muted/60")} aria-current={state === "running" ? "step" : undefined}>
              <span className="relative grid size-8 flex-none place-items-center">
                {state === "done" ? (
                  <motion.span initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-4" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <>
                    <span className={cn("absolute inset-0 rounded-full border-2", state === "running" ? "border-muted-foreground/25" : "border-border")} />
                    {state === "running" && <span className={cn("absolute inset-0 rounded-full border-2 border-transparent border-t-foreground", !reduce && "animate-spin")} />}
                    <span className="text-xs font-semibold text-muted-foreground tabular-nums">{i + 1}</span>
                  </>
                )}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className={cn("text-sm font-medium", state === "waiting" && "text-muted-foreground")}>{s.title}</p>
                <AnimatePresence mode="wait" initial={false}>
                  {state !== "waiting" && (
                    <motion.p key={state} initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -4 }} className="text-sm text-muted-foreground">
                      {state === "done" ? s.done : s.working}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              <span className="sr-only">{state === "done" ? "Done" : state === "running" ? "In progress" : "Not started"}</span>
            </li>
          );
        })}
      </ol>
      <p className="sr-only" aria-live="polite">{finished ? "Setup complete" : `${steps[active]?.title ?? ""} in progress`}</p>
    </section>
  );
}
