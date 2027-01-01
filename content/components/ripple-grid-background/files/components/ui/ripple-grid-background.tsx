"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface RippleGridBackgroundProps {
  /** Cell size in pixels. */
  cell?: number;
  /** Seconds between automatic ripples; 0 turns them off. */
  autoEvery?: number;
  children?: React.ReactNode;
  className?: string;
}

/**
 * A grid of tiles that sends a ripple out from wherever you click, plus a soft
 * automatic ripple every few seconds. Pure CSS animation per tile, driven by its distance.
 */
export function RippleGridBackground({ cell = 44, autoEvery = 4, children, className }: RippleGridBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ cols: 0, rows: 0 });
  const [wave, setWave] = useState({ id: 0, col: -1, row: -1 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize({ cols: Math.ceil(width / cell), rows: Math.ceil(height / cell) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [cell]);

  useEffect(() => {
    if (!autoEvery || !size.cols || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      setWave((w) => ({ id: w.id + 1, col: Math.floor(Math.random() * size.cols), row: Math.floor(Math.random() * size.rows) }));
    }, autoEvery * 1000);
    return () => window.clearInterval(t);
  }, [autoEvery, size.cols, size.rows]);

  const hit = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    setWave((w) => ({ id: w.id + 1, col: Math.floor((e.clientX - r.left) / cell), row: Math.floor((e.clientY - r.top) / cell) }));
  };

  return (
    <div className={cn("relative isolate h-[480px] w-full overflow-hidden rounded-3xl border bg-background", className)}>
      <div
        ref={ref}
        onPointerDown={hit}
        className="absolute inset-0 grid"
        style={{ gridTemplateColumns: `repeat(${size.cols}, ${cell}px)`, gridAutoRows: `${cell}px` }}
        aria-hidden="true"
      >
        {Array.from({ length: size.cols * size.rows }, (_, i) => {
          const col = i % size.cols;
          const row = Math.floor(i / size.cols);
          const d = wave.col < 0 ? -1 : Math.hypot(col - wave.col, row - wave.row);
          return (
            <span
              key={`${i}-${wave.id}`}
              className="border-r border-b border-foreground/[0.07] transition-colors duration-500 hover:bg-foreground/[0.08] hover:duration-0"
              style={d >= 0 ? { animation: `rgb-ripple 900ms ease-out ${d * 55}ms both` } : undefined}
            />
          );
        })}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--background)_85%)]" />
      <div className="pointer-events-none relative grid h-full place-items-center p-6 text-center [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        {children}
      </div>
      <style>{`@keyframes rgb-ripple{0%{background:transparent}25%{background:color-mix(in oklab,var(--foreground) 22%,transparent);transform:scale(.92)}100%{background:transparent;transform:scale(1)}}`}</style>
    </div>
  );
}

export default RippleGridBackground;
