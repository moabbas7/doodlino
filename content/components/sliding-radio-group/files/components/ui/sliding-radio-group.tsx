"use client";

import { useId, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SlidingRadioGroupProps {
  legend: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** "list" = rows with a radio dot; "cards" = selectable tiles. */
  variant?: "list" | "cards";
  name?: string;
  className?: string;
}

/** Radio group built on native radios (arrow keys work) with a highlight that slides to the chosen option. */
export default function SlidingRadioGroup({
  legend,
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  variant = "list",
  name,
  className,
}: SlidingRadioGroupProps) {
  const [inner, setInner] = useState(defaultValue ?? options.find((o) => !o.disabled)?.value ?? "");
  const value = valueProp ?? inner;
  const reduce = useReducedMotion();
  const auto = useId();
  const group = name ?? auto;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 34 };

  const choose = (v: string) => {
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
  };

  return (
    <fieldset className={cn("grid gap-3", className)}>
      <legend className="mb-3 text-sm font-semibold">{legend}</legend>
      <div className={cn("grid gap-2", variant === "cards" && "sm:grid-cols-3")}>
        {options.map((o) => {
          const checked = o.value === value;
          const id = `${group}-${o.value}`;
          return (
            <label
              key={o.value}
              htmlFor={id}
              className={cn(
                "group relative flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 transition-colors",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2",
                checked ? "border-foreground/30" : "hover:bg-accent/60",
                o.disabled && "cursor-not-allowed opacity-50",
                variant === "cards" && "flex-col",
              )}
            >
              {checked && (
                <motion.span
                  layoutId={`${group}-highlight`}
                  transition={spring}
                  className="absolute inset-0 rounded-xl bg-foreground/[0.04] ring-2 ring-foreground"
                  aria-hidden="true"
                />
              )}
              <input
                id={id}
                type="radio"
                name={group}
                value={o.value}
                checked={checked}
                disabled={o.disabled}
                onChange={() => choose(o.value)}
                className="peer sr-only"
                aria-describedby={o.description ? `${id}-d` : undefined}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors",
                  checked ? "border-foreground" : "border-muted-foreground/40",
                  variant === "cards" && "absolute right-4 top-4 mt-0",
                )}
              >
                {checked && <motion.span layoutId={`${group}-dot`} transition={spring} className="size-2.5 rounded-full bg-foreground" />}
              </span>
              {o.icon && <span className="relative z-10 grid size-9 place-items-center rounded-lg bg-muted text-foreground">{o.icon}</span>}
              <span className="relative z-10 grid gap-0.5 pr-6">
                <span className="text-sm font-medium">{o.label}</span>
                {o.description && (
                  <span id={`${id}-d`} className="text-sm text-muted-foreground">
                    {o.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
