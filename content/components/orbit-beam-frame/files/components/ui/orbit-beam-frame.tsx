"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface OrbitBeamFrameProps {
  children: ReactNode;
  /** Beam colour; any CSS colour or a theme variable such as "var(--primary)". */
  color?: string;
  /** Seconds for one lap. */
  duration?: number;
  /** Border thickness in px. */
  width?: number;
  /** Corner radius in px, matched by the inner surface. */
  radius?: number;
  /** Share of the edge the beam covers, 0 to 1. */
  length?: number;
  /** Beams spaced evenly around the edge. */
  beams?: 1 | 2 | 3;
  /** Pause the beam (it also stops for reduced motion). */
  paused?: boolean;
  className?: string;
  innerClassName?: string;
}

/**
 * Wraps anything in a thin border with light beams travelling round it.
 * The beam is an SVG stroke along the rounded edge, so it keeps a steady speed on long sides.
 */
export default function OrbitBeamFrame({
  children,
  color = "var(--primary)",
  duration = 6,
  width = 2,
  radius = 20,
  length = 0.18,
  beams = 1,
  paused = false,
  className,
  innerClassName,
}: OrbitBeamFrameProps) {
  const id = useId().replace(/:/g, "");
  const dash = Math.min(Math.max(length, 0.04), 0.9) * 100;
  const style = { "--obf-r": `${radius}px`, "--obf-w": `${width}px` } as CSSProperties;

  return (
    <div className={cn("relative isolate rounded-[var(--obf-r)] bg-border/60 p-[var(--obf-w)]", className)} style={style}>
      <style>{`
        @keyframes obf-${id} { from { stroke-dashoffset: 0 } to { stroke-dashoffset: -100 } }
        .obf-${id} { animation: obf-${id} ${duration}s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .obf-${id} { animation: none; } }
      `}</style>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-visible">
        {Array.from({ length: beams }, (_, i) => (
          <g key={i} className={`obf-${id}`} style={{ animationDelay: `${(-duration * i) / beams}s`, animationPlayState: paused ? "paused" : "running" }}>
            <rect x="0" y="0" width="100%" height="100%" rx={radius} ry={radius} pathLength={100} fill="none" stroke={color} strokeWidth={width * 3} strokeDasharray={`${dash} ${100 - dash}`} strokeLinecap="round" opacity={0.4} style={{ filter: "blur(6px)" }} />
            {/* The sharp core sits exactly inside the border band, so it never thickens the outline. */}
            <rect
              x={width / 2}
              y={width / 2}
              rx={Math.max(radius - width / 2, 0)}
              ry={Math.max(radius - width / 2, 0)}
              pathLength={100}
              fill="none"
              stroke={color}
              strokeWidth={width}
              strokeDasharray={`${dash} ${100 - dash}`}
              strokeLinecap="round"
              style={{ width: `calc(100% - ${width}px)`, height: `calc(100% - ${width}px)` }}
            />
          </g>
        ))}
      </svg>
      <div className={cn("relative h-full rounded-[calc(var(--obf-r)-var(--obf-w))] bg-card text-card-foreground", innerClassName)}>{children}</div>
    </div>
  );
}
