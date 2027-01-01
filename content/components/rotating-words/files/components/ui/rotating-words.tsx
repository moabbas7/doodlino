"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function RotatingWords({
  before = "Build",
  words = ["faster", "cleaner", "bolder", "together"],
  after = "interfaces.",
  interval = 2200,
  className,
}: {
  before?: string;
  words?: string[];
  after?: string;
  /** Milliseconds each word stays. */
  interval?: number;
  className?: string;
}) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % words.length), interval);
    return () => window.clearInterval(id);
  }, [words.length, interval]);

  return (
    <h2 className={cn("text-4xl font-semibold tracking-tight sm:text-6xl", className)}>
      <span className="sr-only">
        {before} {words.join(", ")} {after}
      </span>
      <span aria-hidden className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.25em]">
        <span>{before}</span>
        <span className="relative inline-grid h-[1.15em] overflow-hidden align-bottom">
          {words.map((w, k) => (
            <span
              key={w}
              className={cn(
                "col-start-1 row-start-1 bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 bg-clip-text text-transparent transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
                k === i ? "translate-y-0 opacity-100 blur-0" : k === (i - 1 + words.length) % words.length ? "-translate-y-full opacity-0 blur-sm" : "translate-y-full opacity-0 blur-sm",
              )}
            >
              {w}
            </span>
          ))}
        </span>
        <span>{after}</span>
      </span>
    </h2>
  );
}

export default RotatingWords;
