"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DriftingGridPatternProps {
  children?: ReactNode;
  /** Size of one grid cell in px. */
  cellSize?: number;
  /** Drift speed in px per second. 0 keeps the grid still. */
  speed?: number;
  /** Drift direction in degrees (0 = right, 90 = down). */
  angle?: number;
  /** Dash pattern for the grid lines, e.g. "4 4". Empty for solid lines. */
  strokeDasharray?: string;
  /** How many cells glow at once. */
  squares?: number;
  /** Milliseconds between glowing-cell refreshes. */
  interval?: number;
  /** Fade the grid out toward the edges with a radial mask. */
  fade?: boolean;
  /** Tailwind classes for the grid lines (use a text-* colour). */
  lineClassName?: string;
  /** Tailwind classes for glowing cells (use a text-* colour). */
  squareClassName?: string;
  className?: string;
  /** Classes for the content layer that sits above the grid. */
  contentClassName?: string;
}

interface Cell {
  id: number;
  gx: number;
  gy: number;
}

/**
 * An SVG grid that drifts slowly behind its children while a few cells light up and fade.
 * Colours come from theme tokens, it pauses off screen and holds still for reduced motion.
 */
export default function DriftingGridPattern({
  children,
  cellSize = 44,
  speed = 12,
  angle = 35,
  strokeDasharray = "",
  squares = 14,
  interval = 1600,
  fade = true,
  lineClassName = "text-border",
  squareClassName = "text-primary",
  className,
  contentClassName,
}: DriftingGridPatternProps) {
  const uid = useId().replace(/:/g, "");
  const patternId = `grid-${uid}`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const patternRef = useRef<SVGPatternElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const [cells, setCells] = useState<Cell[]>([]);

  // Drift animation + glowing cells, both paused when the grid is off screen.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rad = (angle * Math.PI) / 180;
    const vx = Math.cos(rad) * speed;
    const vy = Math.sin(rad) * speed;
    let raf = 0;
    let last = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    let visible = false;
    let seed = 7;
    let nextId = 0;

    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    const apply = () => {
      const { x, y } = offsetRef.current;
      const t = `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
      patternRef.current?.setAttribute("patternTransform", t);
      groupRef.current?.setAttribute("transform", t);
    };

    const pick = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      const { x, y } = offsetRef.current;
      const cols = Math.ceil(w / cellSize);
      const rows = Math.ceil(h / cellSize);
      const startX = Math.floor(-x / cellSize);
      const startY = Math.floor(-y / cellSize);
      setCells(
        Array.from({ length: squares }, () => ({
          id: nextId++,
          gx: startX + Math.floor(rand() * cols),
          gy: startY + Math.floor(rand() * rows),
        })),
      );
    };

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      offsetRef.current.x += vx * dt;
      offsetRef.current.y += vy * dt;
      apply();
      if (visible) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduce) return;
      if (speed !== 0) {
        last = 0;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
      clearInterval(timer);
      timer = setInterval(pick, interval);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
    };

    const first = requestAnimationFrame(pick);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);

    return () => {
      cancelAnimationFrame(first);
      stop();
      io.disconnect();
    };
  }, [angle, speed, cellSize, squares, interval]);

  const mask = fade ? "radial-gradient(ellipse at center, black 30%, transparent 75%)" : undefined;

  return (
    <div ref={wrapRef} className={cn("relative isolate overflow-hidden bg-background text-foreground", className)}>
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        <defs>
          <pattern ref={patternRef} id={patternId} width={cellSize} height={cellSize} patternUnits="userSpaceOnUse">
            <path
              d={`M ${cellSize} 0 L 0 0 0 ${cellSize}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={1}
              strokeDasharray={strokeDasharray || undefined}
              className={lineClassName}
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        <g ref={groupRef} className={squareClassName}>
          {cells.map((c, i) => (
            <rect
              key={c.id}
              x={c.gx * cellSize + 1}
              y={c.gy * cellSize + 1}
              width={cellSize - 1}
              height={cellSize - 1}
              fill="currentColor"
              className="animate-pulse motion-reduce:animate-none"
              style={{ opacity: 0.18, animationDelay: `${(i % 5) * 180}ms`, animationDuration: `${interval * 1.25}ms` }}
            />
          ))}
        </g>
      </svg>
      <div className={cn("relative", contentClassName)}>{children}</div>
    </div>
  );
}
