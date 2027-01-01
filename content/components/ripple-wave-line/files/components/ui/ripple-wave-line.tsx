"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface RippleWaveLineProps {
  /** Any CSS colour; defaults to the text colour. */
  stroke?: string;
  strokeWidth?: number;
  /** Seconds for the line to draw itself in. */
  drawDuration?: number;
  /** How far the line can bend, in px. */
  strength?: number;
  className?: string;
}

const W = 1000;
const H = 200;
const POINTS = 60;

/**
 * A horizontal line that draws itself in, then bends toward the pointer and ripples back
 * into place like a plucked string. Touch works too; reduced motion keeps it straight.
 */
export default function RippleWaveLine({ stroke = "currentColor", strokeWidth = 2, drawDuration = 1.4, strength = 70, className }: RippleWaveLineProps) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const el = svg.current;
    const p = path.current;
    if (!el || !p) return;
    const y = new Float32Array(POINTS + 1);
    const v = new Float32Array(POINTS + 1);
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;
    let idle = 0;

    const draw = () => {
      let energy = 0;
      for (let i = 1; i < POINTS; i++) {
        let force = (y[i - 1]! + y[i + 1]! - 2 * y[i]!) * 0.25 - y[i]! * 0.02;
        if (pointer) {
          const dx = (i / POINTS) * W - pointer.x;
          const pull = Math.exp(-(dx * dx) / (2 * 60 * 60));
          force += (Math.max(-strength, Math.min(strength, pointer.y - H / 2)) - y[i]!) * pull * 0.12;
        }
        v[i] = (v[i]! + force) * 0.94;
        energy += Math.abs(v[i]!) + Math.abs(y[i]!);
      }
      for (let i = 1; i < POINTS; i++) y[i]! += v[i]!;
      let d = `M0 ${H / 2}`;
      for (let i = 1; i <= POINTS; i++) {
        const x0 = ((i - 1) / POINTS) * W, x1 = (i / POINTS) * W;
        d += ` Q${x0.toFixed(1)} ${(H / 2 + y[i - 1]!).toFixed(1)} ${((x0 + x1) / 2).toFixed(1)} ${(H / 2 + (y[i - 1]! + y[i]!) / 2).toFixed(1)}`;
      }
      d += ` L${W} ${H / 2}`;
      p.setAttribute("d", d);
      idle = !pointer && energy < 0.05 ? idle + 1 : 0;
      raf = idle > 10 ? 0 : requestAnimationFrame(draw);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
      wake();
    };
    const leave = () => {
      pointer = null;
      wake();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerup", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerup", leave);
    };
  }, [reduce, strength]);

  return (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className={cn("block h-32 w-full touch-pan-y overflow-visible", className)}>
      <motion.path
        ref={path}
        d={`M0 ${H / 2} L${W} ${H / 2}`}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: drawDuration, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  );
}
