"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export interface TheatreLayer {
  /** A drawing 1200 by 700. Whatever is transparent shows the layer behind it. */
  art: ReactNode;
  /** 0 is the back wall, 1 the front of the stage. */
  depth: number;
}
export interface PaperTheatreParallaxProps {
  /** From back to front. */
  layers: TheatreLayer[];
  title: string;
  text?: string;
  /** Colour of the frame around the stage. */
  frame?: string;
  /** How far the front layer travels, in pixels. */
  travel?: number;
  className?: string;
}

function Sheet({ layer, scroll, mx, my, travel, lit }: { layer: TheatreLayer; scroll: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number>; travel: number; lit: boolean }) {
  const { depth } = layer;
  const x = useTransform(mx, (v) => -v * travel * depth);
  const y = useTransform([scroll, my], ([s, v]: number[]) => (0.5 - s) * travel * 2.2 * depth - v * travel * 0.4 * depth);
  return (
    <motion.div aria-hidden="true" style={{ x, y, scale: 1.04 + depth * 0.08, filter: lit ? `drop-shadow(0 ${3 + depth * 9}px ${3 + depth * 9}px rgb(20 12 30 / 0.34))` : undefined }} className="absolute inset-0 will-change-transform [&>svg]:size-full">
      {layer.art}
    </motion.div>
  );
}

/**
 * A theatre made of cut paper. The sheets stand one behind the other: scrolling and the pointer
 * move them by their distance, so a flat drawing turns into a small stage.
 */
export default function PaperTheatreParallax({ layers, title, text, frame = "#a63a2b", travel = 46, className }: PaperTheatreParallaxProps) {
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end start"] });
  const still = useTransform(scrollYProgress, () => 0.5);
  const soft = { stiffness: 70, damping: 18 };
  const mx = useSpring(0, soft);
  const my = useSpring(0, soft);
  const look = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const dark = `color-mix(in oklab, ${frame}, black 34%)`;

  return (
    <section className={cn("mx-auto w-full max-w-6xl", className)}>
      <div ref={stage} onPointerMove={look} onPointerLeave={() => (mx.set(0), my.set(0))} className="relative rounded-[28px] p-3 shadow-2xl shadow-black/25 sm:p-6" style={{ background: frame }}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] sm:aspect-[12/7]">
          {layers.map((l, i) => (
            <Sheet key={i} layer={l} scroll={reduce ? still : scrollYProgress} mx={mx} my={my} travel={travel} lit={i > 0} />
          ))}
          {/* Curtain edge and the shade the frame throws into the box. */}
          <svg viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 top-0 h-[11%] w-full drop-shadow-[0_8px_8px_rgb(20_12_30/0.4)]">
            <path d={`M0 0H1200V40${Array.from({ length: 12 }, (_, i) => `Q${1150 - i * 100} 104 ${1100 - i * 100} 40`).join("")}Z`} fill={frame} />
            <path d={Array.from({ length: 11 }, (_, i) => `M${(i + 1) * 100} 0V42`).join("")} stroke={dark} strokeWidth="3" />
          </svg>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[14px] shadow-[inset_0_10px_40px_rgb(20_12_30/0.45)]" />
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-2xl text-center">
        <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
        {text && <p className="mt-4 text-pretty text-lg text-muted-foreground">{text}</p>}
      </div>
    </section>
  );
}
