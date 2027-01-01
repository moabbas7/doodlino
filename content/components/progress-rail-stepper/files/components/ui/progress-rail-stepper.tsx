"use client";

import { Check } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface StepperStep {
  title: string;
  description?: string;
}

export interface ProgressRailStepperProps {
  steps?: StepperStep[];
  /** Controlled zero-based index of the active step. */
  current?: number;
  /** Starting step when uncontrolled. */
  defaultCurrent?: number;
  onChange?: (index: number) => void;
  /** Let people jump ahead to steps they have not reached yet. */
  allowSkip?: boolean;
  /** Show the Back / Continue controls under the rail. */
  showControls?: boolean;
  label?: string;
  className?: string;
}

const DEFAULT_STEPS: StepperStep[] = [
  { title: "Account", description: "Email and password" },
  { title: "Workspace", description: "Name your team" },
  { title: "Invite", description: "Add teammates" },
  { title: "Billing", description: "Choose a plan" },
];

export default function ProgressRailStepper({
  steps = DEFAULT_STEPS,
  current,
  defaultCurrent = 1,
  onChange,
  allowSkip = false,
  showControls = true,
  label = "Setup progress",
  className,
}: ProgressRailStepperProps) {
  const [inner, setInner] = useState(defaultCurrent);
  const active = Math.min(Math.max(current ?? inner, 0), steps.length - 1);
  const reduce = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const total = steps.length;
  const pct = total > 1 ? (active / (total - 1)) * 100 : 100;

  function go(i: number) {
    const next = Math.min(Math.max(i, 0), total - 1);
    if (current === undefined) setInner(next);
    onChange?.(next);
  }

  const reachable = (i: number) => allowSkip || i <= active + 1;

  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    let target = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") target = Math.min(i + 1, total - 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") target = Math.max(i - 1, 0);
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = total - 1;
    if (target >= 0) {
      e.preventDefault();
      refs.current[target]?.focus();
    }
  }

  return (
    <div className={cn("w-full max-w-3xl", className)}>
      <nav aria-label={label}>
        <div className="mb-5 flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>
            Step <span className="tabular-nums text-foreground">{active + 1}</span> of {total}
          </span>
          <span className="tabular-nums">{Math.round(pct)}% complete</span>
        </div>
        <ol className="relative flex flex-col gap-6 sm:flex-row sm:gap-0">
          {/* rail (desktop) */}
          <span aria-hidden className="absolute top-4 right-[calc(50%/var(--n))] left-[calc(50%/var(--n))] hidden h-0.5 rounded-full bg-border sm:block" style={{ ["--n" as string]: total }}>
            <motion.span
              className="absolute inset-y-0 left-0 rounded-full bg-primary"
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 26 }}
            />
          </span>
          {/* rail (mobile) */}
          <span aria-hidden className="absolute top-4 bottom-4 left-4 w-0.5 -translate-x-1/2 rounded-full bg-border sm:hidden">
            <motion.span
              className="absolute inset-x-0 top-0 rounded-full bg-primary"
              initial={false}
              animate={{ height: `${pct}%` }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 26 }}
            />
          </span>
          {steps.map((step, i) => {
            const done = i < active;
            const isActive = i === active;
            const can = reachable(i);
            return (
              <li key={step.title + i} className="relative flex flex-1 items-start gap-3 sm:flex-col sm:items-center sm:text-center">
                <button
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  disabled={!can}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`${step.title}${done ? ", completed" : isActive ? ", current step" : ""}`}
                  onClick={() => go(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={cn(
                    "relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors outline-none",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    done && "border-primary bg-primary text-primary-foreground",
                    isActive && "border-primary bg-background text-foreground shadow-[0_0_0_4px] shadow-primary/15",
                    !done && !isActive && "border-border bg-background text-muted-foreground",
                    can ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                  )}
                >
                  {done ? (
                    <motion.span initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      <Check className="size-4" strokeWidth={3} aria-hidden />
                    </motion.span>
                  ) : (
                    <span className="tabular-nums">{i + 1}</span>
                  )}
                </button>
                <div className="min-w-0 pt-1 sm:mt-2 sm:px-2 sm:pt-0">
                  <p className={cn("text-sm font-medium", isActive || done ? "text-foreground" : "text-muted-foreground")}>{step.title}</p>
                  {step.description && <p className="mt-0.5 text-xs text-muted-foreground">{step.description}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </nav>
      {showControls && (
        <div className="mt-8 flex items-center justify-between gap-3 border-t pt-5">
          <button
            type="button"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            className="inline-flex h-9 items-center rounded-lg border bg-background px-4 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => go(active + 1)}
            disabled={active === total - 1}
            className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50"
          >
            {active === total - 2 ? "Finish" : "Continue"}
          </button>
        </div>
      )}
    </div>
  );
}
