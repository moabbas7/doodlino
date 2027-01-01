"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  title: string;
  description?: string;
}

export function StepProgress({
  steps,
  current,
  onStepClick,
  className,
}: {
  steps: Step[];
  /** Index of the active step; steps before it count as done. */
  current: number;
  /** Lets people jump back to finished steps. */
  onStepClick?: (index: number) => void;
  className?: string;
}) {
  return (
    <ol className={cn("flex w-full max-w-2xl items-start", className)}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        const clickable = done && onStepClick;
        return (
          <li key={s.title} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && (
              <span aria-hidden className="absolute top-4 right-1/2 h-0.5 w-full -translate-y-1/2 bg-muted">
                <span
                  className="block h-full origin-left bg-foreground transition-transform duration-500 ease-out"
                  style={{ transform: `scaleX(${i <= current ? 1 : 0})` }}
                />
              </span>
            )}
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepClick(i)}
              aria-current={active ? "step" : undefined}
              aria-label={`Step ${i + 1}: ${s.title}${done ? " (done)" : ""}`}
              className={cn(
                "relative z-10 flex size-8 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all duration-300",
                done && "border-foreground bg-foreground text-background",
                active && "scale-110 border-foreground bg-background shadow-[0_0_0_4px_var(--background),0_0_0_6px_color-mix(in_oklab,var(--foreground)_20%,transparent)]",
                !done && !active && "border-muted bg-background text-muted-foreground",
                clickable && "cursor-pointer hover:scale-110",
              )}
            >
              {done ? <Check className="size-4 animate-in zoom-in-50" strokeWidth={3} /> : i + 1}
            </button>
            <span className={cn("mt-2 px-1 text-sm font-medium", !done && !active && "text-muted-foreground")}>{s.title}</span>
            {s.description && <span className="hidden px-1 text-xs text-muted-foreground sm:block">{s.description}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default StepProgress;
