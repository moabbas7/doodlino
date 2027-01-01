"use client";

import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface OrbitShimmerButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  children: ReactNode;
  /** Colour of the light that runs around the edge. */
  shimmerColor?: string;
  /** Fill colour of the button. */
  background?: string;
  /** Seconds for one lap of the light. */
  duration?: number;
  /** Width of the lit edge in pixels. */
  edge?: number;
}

/**
 * A pill button with a thin streak of light that keeps travelling around its border.
 * The streak is a rotating conic gradient clipped to the edge; it stops for reduced motion.
 */
export default function OrbitShimmerButton({
  children,
  shimmerColor = "#ffffff",
  background = "#0a0a0a",
  duration = 2.8,
  edge = 1.5,
  className,
  style,
  ...props
}: OrbitShimmerButtonProps) {
  const reduce = useReducedMotion();
  return (
    <button
      {...props}
      style={{ ...style, "--os-bg": background, "--os-edge": `${edge}px` } as CSSProperties}
      className={cn(
        "group relative isolate inline-flex h-12 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full px-7 text-sm font-medium text-white",
        "transition-transform duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2",
        className,
      )}
    >
      {/* the travelling light */}
      <span aria-hidden="true" className="absolute inset-0 -z-20 rounded-[inherit]" style={{ background: "color-mix(in oklab, var(--os-bg) 82%, white)" }} />
      <span aria-hidden="true" className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2">
        <motion.span
          className="block size-full"
          style={{ background: `conic-gradient(from 0deg, transparent 0 290deg, ${shimmerColor} 340deg, transparent 360deg)` }}
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration, ease: "linear", repeat: Infinity }}
        />
      </span>
      {/* the face, inset by the edge width */}
      <span aria-hidden="true" className="absolute -z-10 rounded-[inherit] bg-[var(--os-bg)]" style={{ inset: "var(--os-edge)" }} />
      <span
        aria-hidden="true"
        className="absolute -z-10 rounded-[inherit] shadow-[inset_0_-10px_16px_rgba(255,255,255,0.07)] transition-shadow duration-300 group-hover:shadow-[inset_0_-8px_18px_rgba(255,255,255,0.2)]"
        style={{ inset: "var(--os-edge)" }}
      />
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
