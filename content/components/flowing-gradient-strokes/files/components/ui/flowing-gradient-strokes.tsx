"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FlowingGradientStrokesProps {
  /** Colours the strokes and glows blend through. Any CSS colour, theme variables work too. */
  colors?: string[];
  /** Seconds for one stroke to draw itself in. */
  duration?: number;
  /** Number of flowing lines. */
  lines?: number;
  /** Stroke width in viewBox units. */
  strokeWidth?: number;
  /** Content laid over the background. */
  children?: ReactNode;
  className?: string;
}

const W = 1440;
const H = 900;

/** Builds a smooth wave across the viewBox; purely deterministic so SSR and client match. */
function wavePath(i: number, total: number) {
  const baseY = H * 0.18 + (H * 0.64 * i) / Math.max(1, total - 1);
  const amp = 70 + ((i * 37) % 60);
  const phase = (i * 0.9) % (Math.PI * 2);
  const steps = 6;
  let d = `M ${-100} ${baseY.toFixed(1)}`;
  for (let s = 1; s <= steps; s++) {
    const x0 = -100 + ((W + 200) * (s - 1)) / steps;
    const x1 = -100 + ((W + 200) * s) / steps;
    const y = baseY + Math.sin(phase + s * 1.15) * amp;
    const cx = (x0 + x1) / 2;
    const cy = baseY + Math.sin(phase + s * 1.15 - 0.6) * amp * 1.4;
    d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

/** A full-bleed background of soft, drifting colour glows crossed by gradient lines that draw and flow on loop. */
export default function FlowingGradientStrokes({
  colors = ["var(--chart-2)", "var(--chart-3)", "var(--chart-5)", "var(--chart-4)"],
  duration = 4,
  lines = 9,
  strokeWidth = 2,
  children,
  className,
}: FlowingGradientStrokesProps) {
  const reduce = useReducedMotion() ?? false;
  const uid = useId().replace(/:/g, "");
  const palette = colors.length ? colors : ["currentColor"];
  const paths = Array.from({ length: lines }, (_, i) => wavePath(i, lines));

  const blobs = [
    { cx: W * 0.2, cy: H * 0.3, r: 380, c: palette[0], dx: 120, dy: 60 },
    { cx: W * 0.8, cy: H * 0.25, r: 340, c: palette[1 % palette.length], dx: -100, dy: 90 },
    { cx: W * 0.55, cy: H * 0.8, r: 420, c: palette[2 % palette.length], dx: 80, dy: -70 },
  ];

  return (
    <section className={cn("relative isolate flex min-h-svh w-full items-center justify-center overflow-hidden bg-background", className)}>
      <svg
        aria-hidden
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 -z-10 size-full"
      >
        <defs>
          <filter id={`${uid}-blur`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="90" />
          </filter>
          {paths.map((_, i) => (
            <linearGradient key={i} id={`${uid}-g${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" style={{ stopColor: palette[i % palette.length], stopOpacity: 0 }} />
              <stop offset="35%" style={{ stopColor: palette[i % palette.length] }} />
              <stop offset="70%" style={{ stopColor: palette[(i + 1) % palette.length] }} />
              <stop offset="100%" style={{ stopColor: palette[(i + 2) % palette.length], stopOpacity: 0 }} />
            </linearGradient>
          ))}
        </defs>

        <g filter={`url(#${uid}-blur)`} opacity="0.45">
          {blobs.map((b, i) => (
            <motion.circle
              key={i}
              cx={b.cx}
              cy={b.cy}
              r={b.r}
              style={{ fill: b.c }}
              animate={reduce ? undefined : { x: [0, b.dx, 0], y: [0, b.dy, 0], scale: [1, 1.12, 1] }}
              transition={{ duration: duration * 3 + i * 2, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </g>

        <g fill="none" strokeLinecap="round">
          {paths.map((d, i) => (
            <g key={i}>
              <path d={d} stroke={`url(#${uid}-g${i})`} strokeWidth={strokeWidth} opacity="0.12" />
              <motion.path
                d={d}
                stroke={`url(#${uid}-g${i})`}
                strokeWidth={strokeWidth}
                initial={reduce ? { pathLength: 1, opacity: 0.8 } : { pathLength: 0, pathOffset: 0, opacity: 0 }}
                animate={
                  reduce
                    ? { pathLength: 1, opacity: 0.8 }
                    : { pathLength: [0, 0.55, 0.55, 0], pathOffset: [0, 0, 0.45, 1], opacity: [0, 1, 1, 0] }
                }
                transition={
                  reduce
                    ? { duration: 0 }
                    : { duration: duration * 2, delay: (i * duration) / lines, repeat: Infinity, ease: "easeInOut", times: [0, 0.4, 0.75, 1] }
                }
              />
            </g>
          ))}
        </g>
      </svg>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--background)_85%)]" />
      {children && <div className="relative z-10 w-full">{children}</div>}
    </section>
  );
}
