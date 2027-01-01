"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const LABELS = ["Terrible", "Bad", "Okay", "Good", "Amazing"];

export function StarRating({
  value,
  onChange,
  max = 5,
  readOnly = false,
  size = 28,
  labels = LABELS,
  className,
}: {
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  readOnly?: boolean;
  /** Star size in pixels. */
  size?: number;
  labels?: string[];
  className?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value;

  return (
    <div className={cn("inline-flex flex-col items-center gap-2", className)}>
      <div
        role="radiogroup"
        aria-label="Rating"
        className="flex gap-1"
        onMouseLeave={() => setHover(null)}
        onKeyDown={(e) => {
          if (readOnly) return;
          if (e.key === "ArrowRight" || e.key === "ArrowUp") onChange?.(Math.min(max, value + 1));
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") onChange?.(Math.max(1, value - 1));
        }}
      >
        {Array.from({ length: max }, (_, i) => {
          const n = i + 1;
          const on = n <= shown;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={n === value}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              tabIndex={readOnly ? -1 : n === Math.max(1, value) ? 0 : -1}
              disabled={readOnly}
              onMouseEnter={() => !readOnly && setHover(n)}
              onClick={() => onChange?.(n)}
              className="rounded-md transition-transform outline-none hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring active:scale-90 disabled:cursor-default disabled:hover:scale-100"
            >
              <Star
                style={{ width: size, height: size, transitionDelay: `${i * 30}ms` }}
                className={cn(
                  "transition-colors duration-200",
                  on ? "fill-amber-400 text-amber-400" : "fill-transparent text-muted-foreground/40",
                )}
              />
            </button>
          );
        })}
      </div>
      {!readOnly && (
        <p className="h-5 text-sm text-muted-foreground" aria-live="polite">
          {shown ? labels[shown - 1] : "Tap to rate"}
        </p>
      )}
    </div>
  );
}

export default StarRating;
