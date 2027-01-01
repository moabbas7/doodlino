"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const LINE = 22;

export function AutoGrowTextarea({
  value,
  onChange,
  label = "Message",
  maxLength = 280,
  minRows = 3,
  maxRows = 10,
  placeholder = "Write something…",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  maxLength?: number;
  minRows?: number;
  maxRows?: number;
  placeholder?: string;
  className?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    const pad = 24;
    el.style.height = `${Math.min(Math.max(el.scrollHeight, minRows * LINE + pad), maxRows * LINE + pad)}px`;
  }, [value, minRows, maxRows]);

  const left = maxLength - value.length;
  const pct = Math.min(1, value.length / maxLength);
  const r = 9;
  const c = 2 * Math.PI * r;
  const tone = left === 0 ? "red" : left <= 20 ? "amber" : "base";

  return (
    <div className={cn("w-full max-w-lg", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="rounded-xl border bg-background focus-within:ring-4 focus-within:ring-ring/15">
        <textarea
          ref={ref}
          id={id}
          value={value}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="block w-full resize-none bg-transparent px-3.5 py-3 text-[15px] leading-[22px] outline-none placeholder:text-muted-foreground"
        />
        <div className="flex items-center justify-end gap-2 border-t px-3 py-2">
          <span
            aria-live="polite"
            className={cn(
              "text-xs tabular-nums",
              tone === "red" ? "text-red-500" : tone === "amber" ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
            )}
          >
            {left} left
          </span>
          <svg viewBox="0 0 24 24" className="size-5 -rotate-90" aria-hidden>
            <circle cx="12" cy="12" r={r} fill="none" strokeWidth="2.5" className="stroke-muted" />
            <circle
              cx="12"
              cy="12"
              r={r}
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - pct)}
              className={cn(
                "transition-[stroke-dashoffset] duration-200",
                tone === "red" ? "stroke-red-500" : tone === "amber" ? "stroke-amber-500" : "stroke-foreground",
              )}
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default AutoGrowTextarea;
