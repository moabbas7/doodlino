"use client";

import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

export interface XrayLensProps {
  /** What everybody sees. */
  children: ReactNode;
  /** The same thing at the same size, seen through the lens. */
  inside: ReactNode;
  /** Radius of the lens in pixels. */
  radius?: number;
  /** Colour of the ring. */
  ring?: string;
  /** Where the lens rests, as a share of width and height. */
  rest?: [x: number, y: number];
  label?: string;
  className?: string;
}

/**
 * A lens that looks through one layer into another: a finished screen and its blueprint, a photo
 * and its sketch, before and after. It follows the pointer or a finger, and the arrow keys move it.
 * Press to look closer.
 */
export default function XrayLens({ children, inside, radius = 92, ring = "#2f6fed", rest = [0.68, 0.42], label = "X-ray lens. Use the arrow keys to move it.", className }: XrayLensProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const goalX = useMotionValue(rest[0]);
  const goalY = useMotionValue(rest[1]);
  const soft = reduce ? { stiffness: 5000, damping: 200 } : { stiffness: 420, damping: 36, mass: 0.6 };
  const x = useSpring(goalX, soft);
  const y = useSpring(goalY, soft);
  const r = useMotionValue(radius);
  const left = useMotionTemplate`calc(${x} * 100%)`;
  const top = useMotionTemplate`calc(${y} * 100%)`;
  const clip = useMotionTemplate`circle(${r}px at ${left} ${top})`;
  const width = useMotionTemplate`calc(${r}px * 2)`;

  const follow = (e: PointerEvent) => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    goalX.set(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)));
    goalY.set(Math.min(1, Math.max(0, (e.clientY - box.top) / box.height)));
  };
  const grow = (to: number) => animate(r, to, reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 24 });
  const onKey = (e: KeyboardEvent) => {
    const by = { ArrowLeft: [-0.06, 0], ArrowRight: [0.06, 0], ArrowUp: [0, -0.06], ArrowDown: [0, 0.06] }[e.key];
    if (by) {
      e.preventDefault();
      goalX.set(Math.min(1, Math.max(0, goalX.get() + by[0])));
      goalY.set(Math.min(1, Math.max(0, goalY.get() + by[1])));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      grow(r.get() > radius * 1.2 ? radius : radius * 1.6);
    }
  };

  return (
    <div
      ref={root}
      role="application"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKey}
      onPointerMove={follow}
      onPointerDown={(e) => {
        follow(e);
        grow(radius * 1.45);
      }}
      onPointerUp={() => grow(radius)}
      onPointerCancel={() => grow(radius)}
      onPointerLeave={() => {
        goalX.set(rest[0]);
        goalY.set(rest[1]);
        grow(radius);
      }}
      className={cn("group relative touch-pan-y select-none overflow-hidden outline-none", className)}
    >
      {children}
      <motion.div aria-hidden="true" inert className="absolute inset-0" style={{ clipPath: clip }}>
        {inside}
      </motion.div>
      <motion.span aria-hidden="true" className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_12px_40px_-8px_rgb(0_0_0/.45),inset_0_0_24px_rgb(0_0_0/.12)] group-focus-visible:outline-3 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring" style={{ left, top, width, border: `3px solid ${ring}` }}>
        {[0, 90, 180, 270].map((a) => (
          <span key={a} className="absolute inset-0" style={{ rotate: `${a}deg` }}>
            <span className="absolute left-1/2 top-0 h-2.5 w-0.5 -translate-x-1/2" style={{ background: ring }} />
          </span>
        ))}
      </motion.span>
    </div>
  );
}
