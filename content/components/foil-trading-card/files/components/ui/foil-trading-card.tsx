"use client";

import { useState, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface FoilTradingCardProps {
  /** The picture. The foil shines on it. */
  art: ReactNode;
  name: string;
  number: string;
  /** Under the name. */
  line: string;
  /** The other side. */
  back: ReactNode;
  /** Colour of the frame and the back. */
  color?: string;
  /** Degrees it leans at the edge. */
  tilt?: number;
  className?: string;
}

/**
 * A collector's card with real foil: it leans towards the pointer, the rainbow travels with the
 * light, and a press turns it over.
 */
export default function FoilTradingCard({ art, name, number, line, back, color = "#23395d", tilt = 14, className }: FoilTradingCardProps) {
  const reduce = useReducedMotion();
  const [turned, setTurned] = useState(false);
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const near = useMotionValue(0);
  const soft = { stiffness: 190, damping: 19 };
  const sx = useSpring(x, soft);
  const sy = useSpring(y, soft);
  const shine = useSpring(near, { stiffness: 120, damping: 22 });
  const rotateX = useTransform(sy, [0, 1], [tilt, -tilt]);
  const rotateY = useTransform(sx, [0, 1], [-tilt, tilt]);
  const px = useTransform(sx, (v) => v * 100);
  const py = useTransform(sy, (v) => v * 100);
  const sweep = useTransform([sx, sy], ([a, b]: number[]) => 100 - (a * 60 + b * 40));
  const rainbow = useMotionTemplate`${sweep}% ${sweep}%`;
  const glare = useMotionTemplate`radial-gradient(circle at ${px}% ${py}%, rgb(255 255 255 / 0.75), rgb(255 255 255 / 0.12) 38%, transparent 62%)`;
  const strength = useTransform(shine, [0, 1], [0.34, 0.85]);

  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width);
    y.set((e.clientY - r.top) / r.height);
    near.set(1);
  };
  const leave = () => (x.set(0.5), y.set(0.5), near.set(0));

  return (
    <div onPointerMove={move} onPointerLeave={leave} className={cn("w-[280px] [perspective:1100px]", className)}>
      <motion.div style={{ rotateX, rotateY }} className="[transform-style:preserve-3d]">
        <motion.button
          type="button"
          aria-pressed={turned}
          aria-label={`${name}, ${turned ? "show the picture" : "turn the card over"}`}
          onClick={() => setTurned(!turned)}
          initial={false}
          animate={{ rotateY: turned ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 130, damping: 17 }}
          className="relative block aspect-[5/7] w-full rounded-[20px] text-left outline-none [transform-style:preserve-3d] focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <span className="absolute inset-0 flex flex-col overflow-hidden rounded-[20px] p-3 text-white shadow-2xl shadow-black/35 [backface-visibility:hidden]" style={{ background: color }}>
            <span className="relative block min-h-0 flex-1 overflow-hidden rounded-[12px] [&>svg]:size-full">
              {art}
              <motion.span
                aria-hidden="true"
                style={{ backgroundPosition: rainbow, opacity: strength }}
                className="absolute inset-0 bg-[repeating-linear-gradient(115deg,#ff5f6d_0%,#ffc371_7%,#f9f871_14%,#7df2a5_21%,#62cfff_28%,#a98bff_35%,#ff5f6d_42%)] bg-[length:300%_300%] mix-blend-color-dodge [mask-image:repeating-linear-gradient(115deg,black_0_3px,rgb(0_0_0/0.45)_3px_7px)]"
              />
              <motion.span aria-hidden="true" style={{ backgroundImage: glare, opacity: shine }} className="absolute inset-0 mix-blend-soft-light" />
            </span>
            <span className="block px-1 pb-1 pt-3">
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-xl font-bold leading-none tracking-tight">{name}</span>
                <span className="text-sm tabular-nums opacity-80">{number}</span>
              </span>
              <span className="mt-1.5 block text-sm opacity-80">{line}</span>
            </span>
          </span>
          <span className="absolute inset-0 rotate-y-180 overflow-hidden rounded-[20px] p-3 text-white shadow-2xl shadow-black/35 [backface-visibility:hidden]" style={{ background: color }}>
            <span className="block h-full rounded-[12px] border border-white/25 p-4">{back}</span>
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}
