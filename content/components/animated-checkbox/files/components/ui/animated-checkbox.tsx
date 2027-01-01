"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export function AnimatedCheckbox({
  checked,
  onCheckedChange,
  label,
  description,
  strike = true,
  className,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  /** Strike the label through when checked, like a to-do. */
  strike?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className={cn("group flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-muted/60", className)}>
      <span className="relative mt-0.5 inline-flex size-5 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
          className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-md border-2 border-muted-foreground/40 transition-colors checked:border-foreground checked:bg-foreground focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none"
        />
        <svg viewBox="0 0 20 20" className="pointer-events-none relative size-5 text-background" aria-hidden>
          <path
            d="M5 10.5l3.2 3.2L15 6.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="16"
            strokeDashoffset={checked ? 0 : 16}
            className="transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
          />
        </svg>
      </span>
      <span className="min-w-0">
        <span className={cn("relative inline-block text-sm font-medium transition-colors", strike && checked && "text-muted-foreground")}>
          {label}
          {strike && (
            <span
              aria-hidden
              className={cn(
                "absolute top-1/2 left-0 h-px w-full origin-left bg-muted-foreground transition-transform duration-300",
                checked ? "scale-x-100" : "scale-x-0",
              )}
            />
          )}
        </span>
        {description && <span className="block text-xs text-muted-foreground">{description}</span>}
      </span>
    </label>
  );
}

export default AnimatedCheckbox;
