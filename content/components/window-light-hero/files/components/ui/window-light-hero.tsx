"use client";

import { useId, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface WindowLightHeroProps {
  title: string;
  text: string;
  actions?: ReactNode;
  /** Small line at the foot of the wall. */
  note?: string;
  /** The wall and the light on it, by day and in dark mode. */
  day?: { wall: string; light: string; ink: string };
  night?: { wall: string; light: string; ink: string };
  className?: string;
}

/** Leaves along a branch: position, size and turn. */
const LEAVES = [[8, 60, 34, -40], [40, 44, 40, 24], [74, 62, 44, -52], [104, 34, 46, 18], [140, 54, 50, -46], [172, 22, 48, 14], [210, 40, 52, -50], [238, 6, 46, 6], [272, 22, 44, -40]];

function Branch({ className }: { className?: string }) {
  return (
    <svg viewBox="-10 -40 330 160" className={className}>
      <path d="M0 74Q130 60 300 0" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      {LEAVES.map(([x, y, s, r]) => (
        <path key={x} d={`M0 0Q${s * 0.5}${-s * 0.42} ${s} 0Q${s * 0.5} ${s * 0.42} 0 0Z`} transform={`translate(${x} ${y}) rotate(${r})`} fill="currentColor" />
      ))}
    </svg>
  );
}

/**
 * A hero with nothing in it but good light. The sun falls through a window onto the wall, a branch
 * moves outside, and the light follows the pointer a little. In dark mode it is the moon.
 */
export default function WindowLightHero({ title, text, actions, note, day = { wall: "#b9c4c6", light: "#fff1cf", ink: "#182124" }, night = { wall: "#151c26", light: "#8fb0d6", ink: "#eef3f8" }, className }: WindowLightHeroProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const mx = useSpring(0, { stiffness: 40, damping: 18 });
  const my = useSpring(0, { stiffness: 40, damping: 18 });
  const x = useTransform(mx, (v) => v * 46);
  const y = useTransform(my, (v) => v * 26);
  const skew = useTransform(mx, (v) => -17 + v * 5);

  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const tones = { "--wall-d": day.wall, "--light-d": day.light, "--ink-d": day.ink, "--wall-n": night.wall, "--light-n": night.light, "--ink-n": night.ink } as CSSProperties;
  return (
    <section
      aria-labelledby={`${id}-title`}
      onPointerMove={move}
      style={tones}
      className={cn(
        "relative isolate flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[var(--wall)] text-[var(--ink)] [--ink:var(--ink-d)] [--light:var(--light-d)] [--wall:var(--wall-d)] dark:[--ink:var(--ink-n)] dark:[--light:var(--light-n)] dark:[--wall:var(--wall-n)]",
        className,
      )}
    >
      {/* The wall is a little brighter where the room opens up. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_75%_10%,color-mix(in_oklab,var(--light)_34%,transparent),transparent_70%)]" />
      <motion.div aria-hidden="true" initial={reduce ? false : { opacity: 0, x: -160 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 2.4, ease: [0.2, 0.6, 0.2, 1] }} className="absolute inset-0 -z-10">
        <motion.div style={{ x, y, skewX: skew, rotate: 5 }} className="absolute left-[34%] top-[-14%] h-[104%] w-[62%] opacity-90 blur-[7px] [mask-image:linear-gradient(200deg,black_45%,transparent_96%)] max-sm:left-[6%] max-sm:h-[74%] max-sm:w-[96%] dark:opacity-45">
          <div className="grid size-full grid-cols-3 grid-rows-3 gap-[2.6%]">
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className="bg-[linear-gradient(160deg,var(--light),color-mix(in_oklab,var(--light)_78%,var(--wall)))]" />
            ))}
          </div>
          {/* The branch only shows where the light is, like a real shadow. */}
          <div className="absolute inset-0 overflow-hidden text-[color-mix(in_oklab,var(--wall),black_10%)] opacity-80">
            <motion.div animate={reduce ? undefined : { rotate: [0, 2.4, -1, 1.6, 0], x: [0, 7, -3, 4, 0] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }} className="absolute -left-[4%] top-[8%] w-[92%] origin-bottom-left">
              <Branch className="w-full" />
            </motion.div>
            <motion.div animate={reduce ? undefined : { rotate: [0, -2.8, 1.2, -1, 0], x: [0, -6, 4, 0] }} transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }} className="absolute left-[24%] top-[44%] w-[82%] origin-bottom-right">
              <Branch className="w-full -scale-x-100" />
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-40 sm:px-12 sm:pb-14">
        <h1 id={`${id}-title`} className="max-w-4xl text-balance text-[clamp(3rem,8.4vw,7rem)] font-semibold leading-[0.92] tracking-[-0.045em]">
          {title}
        </h1>
        <div className="mt-8 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-md text-pretty text-lg leading-snug sm:text-xl">{text}</p>
          {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
        </div>
        {note && <p className="mt-10 border-t border-current/20 pt-5 text-sm">{note}</p>}
      </div>
    </section>
  );
}
