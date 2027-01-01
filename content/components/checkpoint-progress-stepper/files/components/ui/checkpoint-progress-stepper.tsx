"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StepperStep {
  title: string;
  description?: string;
  /** Optional body shown under the step list while this step is active. */
  content?: ReactNode;
}

export interface CheckpointProgressStepperProps {
  steps?: StepperStep[];
  /** Controlled active step (0-based). Leave undefined to let the component manage it. */
  current?: number;
  /** Starting step when uncontrolled. */
  defaultCurrent?: number;
  onChange?: (step: number) => void;
  /** When true, users can only jump back to steps they have already reached. */
  linear?: boolean;
  /** Accessible name of the nav landmark. */
  label?: string;
  finishLabel?: string;
  onFinish?: () => void;
  className?: string;
}

const DEFAULT_STEPS: StepperStep[] = [
  { title: "Account", description: "Name and work email" },
  { title: "Workspace", description: "Team name and URL" },
  { title: "Invite", description: "Add your teammates" },
  { title: "Billing", description: "Pick a plan" },
  { title: "Launch", description: "Review and go live" },
];

/** A controlled step-by-step progress indicator with checkpoints, an animated rail and back/next controls. */
export default function CheckpointProgressStepper({
  steps = DEFAULT_STEPS,
  current,
  defaultCurrent = 0,
  onChange,
  linear = true,
  label = "Setup progress",
  finishLabel = "Finish",
  onFinish,
  className,
}: CheckpointProgressStepperProps) {
  const [inner, setInner] = useState(defaultCurrent);
  const [reached, setReached] = useState(defaultCurrent);
  const total = steps.length;
  const active = Math.min(Math.max(current ?? inner, 0), Math.max(total - 1, 0));
  const furthest = Math.max(reached, active);
  const reduce = useReducedMotion();
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const go = (i: number) => {
    const next = Math.min(Math.max(i, 0), total - 1);
    if (next === active) return;
    if (current === undefined) setInner(next);
    setReached((r) => Math.max(r, next));
    onChange?.(next);
  };

  const canJump = (i: number) => !linear || i <= furthest;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let target = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") target = i + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") target = i - 1;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = total - 1;
    if (target < 0 || target >= total) return;
    e.preventDefault();
    refs.current[target]?.focus();
  };

  const progress = total > 1 ? active / (total - 1) : 1;
  const isLast = active === total - 1;
  const step = steps[active];

  return (
    <div className={cn("w-full max-w-4xl rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-8", className)}>
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-muted-foreground">
          Step <span className="text-foreground tabular-nums">{active + 1}</span> of <span className="tabular-nums">{total}</span>
        </p>
        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted sm:w-40" aria-hidden>
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={false}
            animate={{ width: `${((active + 1) / total) * 100}%` }}
            transition={{ duration: reduce ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <nav aria-label={label}>
        <div className="relative">
          {/* horizontal rail */}
          <div className="absolute top-4 right-[calc(50%/var(--n))] left-[calc(50%/var(--n))] hidden h-0.5 bg-border md:block" style={{ ["--n" as string]: total }} aria-hidden>
            <motion.div
              className="h-full origin-left bg-primary"
              initial={false}
              animate={{ scaleX: progress }}
              transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          {/* vertical rail */}
          <div className="absolute top-4 bottom-4 left-4 w-0.5 -translate-x-1/2 bg-border md:hidden" aria-hidden>
            <motion.div
              className="w-full origin-top bg-primary"
              style={{ height: "100%" }}
              initial={false}
              animate={{ scaleY: progress }}
              transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <ol className="relative flex flex-col gap-5 md:flex-row md:gap-0">
          {steps.map((s, i) => {
            const done = i < active;
            const isActive = i === active;
            const enabled = canJump(i);
            return (
              <li key={s.title + i} className="relative flex flex-1 items-start gap-3 md:flex-col md:items-center md:text-center">
                <button
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => enabled && go(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  aria-current={isActive ? "step" : undefined}
                  aria-disabled={!enabled || undefined}
                  aria-describedby={s.description ? `${base}-d${i}` : undefined}
                  className={cn(
                    "group relative z-10 flex items-start gap-3 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card md:flex-col md:items-center md:text-center",
                    enabled ? "cursor-pointer" : "cursor-not-allowed",
                  )}
                >
                  <span
                    className={cn(
                      "relative flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors duration-300",
                      done && "border-primary bg-primary text-primary-foreground",
                      isActive && "border-primary bg-card text-foreground",
                      !done && !isActive && "border-border bg-card text-muted-foreground",
                      enabled && !isActive && "group-hover:border-primary/60",
                    )}
                  >
                    {isActive && !reduce && (
                      <motion.span
                        className="absolute inset-0 rounded-full border-2 border-primary"
                        initial={{ scale: 1, opacity: 0.6 }}
                        animate={{ scale: 1.6, opacity: 0 }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                        aria-hidden
                      />
                    )}
                    <AnimatePresence mode="wait" initial={false}>
                      {done ? (
                        <motion.span key="c" initial={reduce ? false : { scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
                          <Check className="size-4" strokeWidth={3} aria-hidden />
                        </motion.span>
                      ) : (
                        <motion.span key="n" initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="tabular-nums">
                          {i + 1}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                  <span className="min-w-0 pt-1 md:px-2 md:pt-0">
                    <span className={cn("block text-sm font-semibold transition-colors", isActive || done ? "text-foreground" : "text-muted-foreground")}>
                      {s.title}
                      <span className="sr-only">{done ? " (completed)" : isActive ? " (current)" : ""}</span>
                    </span>
                    {s.description && (
                      <span id={`${base}-d${i}`} className="mt-0.5 block text-xs text-muted-foreground">
                        {s.description}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
          </ol>
        </div>
      </nav>

      <div className="mt-8 min-h-24 rounded-xl border border-dashed border-border bg-muted/40 p-5" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {step?.content ?? (
              <>
                <h3 className="text-base font-semibold">{step?.title}</h3>
                {step?.description && <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => go(active - 1)}
          disabled={active === 0}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back
        </button>
        <button
          type="button"
          onClick={() => (isLast ? onFinish?.() : go(active + 1))}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
        >
          {isLast ? finishLabel : "Continue"}
          {isLast ? <Check className="size-4" aria-hidden /> : <ArrowRight className="size-4" aria-hidden />}
        </button>
      </div>
    </div>
  );
}
