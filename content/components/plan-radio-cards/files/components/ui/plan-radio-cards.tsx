"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export interface PlanOption {
  value: string;
  name: string;
  price: string;
  description: string;
  badge?: string;
}

export function PlanRadioCards({
  options,
  value,
  onChange,
  label = "Choose a plan",
  className,
}: {
  options: PlanOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset className={cn("w-full max-w-md", className)}>
      <legend className="mb-3 text-sm font-medium">{label}</legend>
      <div className="space-y-2.5">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={o.value}
              className={cn(
                "relative flex cursor-pointer items-start gap-3 rounded-2xl border bg-card p-4 transition-all duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20",
                on ? "border-foreground shadow-md" : "hover:border-foreground/30",
              )}
            >
              <input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="sr-only" />
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  on ? "border-foreground" : "border-muted-foreground/40",
                )}
              >
                <span className={cn("size-2.5 rounded-full bg-foreground transition-transform duration-200", on ? "scale-100" : "scale-0")} />
              </span>
              <span className="flex-1">
                <span className="flex items-center gap-2 font-medium">
                  {o.name}
                  {o.badge && (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      {o.badge}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{o.description}</span>
              </span>
              <span className="text-sm font-semibold tabular-nums">{o.price}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default PlanRadioCards;
