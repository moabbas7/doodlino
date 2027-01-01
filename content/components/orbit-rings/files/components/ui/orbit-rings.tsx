"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface OrbitRing {
  /** Distance from the centre in px. */
  radius: number;
  /** Seconds for one full lap. */
  duration?: number;
  reverse?: boolean;
  /** Items spread evenly round the ring; each keeps upright while it travels. */
  items: { node: ReactNode; label: string }[];
  /** Size of each item in px. */
  itemSize?: number;
}

export interface OrbitRingsProps {
  rings: OrbitRing[];
  /** Shown in the middle, e.g. a logo. */
  center?: ReactNode;
  showPaths?: boolean;
  /** Pause the orbit while the pointer is over it. */
  pauseOnHover?: boolean;
  className?: string;
}

/** Icons orbiting a centre on concentric rings, each ring at its own speed and direction. Pure CSS, so it stays smooth. */
export default function OrbitRings({ rings, center, showPaths = true, pauseOnHover = true, className }: OrbitRingsProps) {
  const size = Math.max(...rings.map((r) => r.radius + (r.itemSize ?? 40) / 2)) * 2 + 8;

  return (
    <div
      className={cn("orbit-rings group relative mx-auto max-w-full", pauseOnHover && "orbit-pausable", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Orbit of ${rings.flatMap((r) => r.items.map((i) => i.label)).join(", ")}`}
    >
      {showPaths &&
        rings.map((r, i) => (
          <span
            key={`p${i}`}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 rounded-full border border-dashed border-foreground/15"
            style={{ width: r.radius * 2, height: r.radius * 2, marginLeft: -r.radius, marginTop: -r.radius }}
          />
        ))}

      {rings.map((r, ri) => {
        const d = r.duration ?? 20 + ri * 10;
        const s = r.itemSize ?? 40;
        return r.items.map((it, ii) => {
          const start = (360 / r.items.length) * ii;
          const style = {
            "--start": `${start}deg`,
            "--radius": `${r.radius}px`,
            "--dir": r.reverse ? -1 : 1,
            width: s,
            height: s,
            marginLeft: -s / 2,
            marginTop: -s / 2,
            animationDuration: `${d}s`,
          } as CSSProperties;
          return (
            <span key={`${ri}-${ii}`} aria-hidden="true" className="orbit-item absolute left-1/2 top-1/2" style={style}>
              <span className="grid size-full place-items-center rounded-full border bg-background text-foreground shadow-sm">{it.node}</span>
            </span>
          );
        });
      })}

      {center && <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">{center}</div>}

      <style>{`
        @keyframes orbit-spin {
          from { transform: rotate(calc(var(--start) * 1)) translateX(var(--radius)) rotate(calc(var(--start) * -1)); }
          to { transform: rotate(calc(var(--start) + 360deg * var(--dir))) translateX(var(--radius)) rotate(calc((var(--start) + 360deg * var(--dir)) * -1)); }
        }
        .orbit-item { animation: orbit-spin linear infinite; transform: rotate(var(--start)) translateX(var(--radius)) rotate(calc(var(--start) * -1)); }
        .orbit-pausable:hover .orbit-item { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .orbit-item { animation: none; } }
      `}</style>
    </div>
  );
}
