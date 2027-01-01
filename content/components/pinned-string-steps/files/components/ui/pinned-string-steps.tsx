"use client";

import { useId, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

export interface PinnedStep {
  title: string;
  text: string;
  /** A small picture on top of the note. */
  picture?: ReactNode;
  /** Colour of the paper. */
  paper?: string;
}
export interface PinnedStringStepsProps {
  title: string;
  text?: string;
  steps: PinnedStep[];
  /** Colour of the string and the pins. */
  string?: string;
  className?: string;
}

/** Height of a pin in pixels: the notes hang at two heights, like on a real wall. */
const PINS = [34, 82];

/** One note. It hangs from its pin, so brushing past sets it swinging. */
function Note({ step, at, string, shown }: { step: PinnedStep; at: number; string: string; shown: boolean }) {
  const reduce = useReducedMotion();
  const rest = [-1.6, 1.3, -0.7, 1.8][at % 4];
  const push = useMotionValue(rest);
  const swing = useSpring(push, { stiffness: 46, damping: 3.6, mass: 1.1 });

  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);

  const brush = (e: PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    // The faster the pointer passes, the further the note swings.
    const speed = Math.max(-26, Math.min(26, e.movementX));
    if (Math.abs(speed) < 3) return;
    push.set(Math.max(-13, Math.min(13, rest - speed * 0.6)));
    clearTimeout(calm.current);
    calm.current = setTimeout(() => push.set(rest), 90);
  };

  return (
    <motion.li initial={false} animate={{ opacity: shown ? 1 : 0, y: shown || reduce ? 0 : -18 }} transition={{ delay: reduce ? 0 : 0.35 + at * 0.28, type: "spring", stiffness: 240, damping: 20 }} style={{ "--pin": `${PINS[at % 2]}px` } as CSSProperties} className="relative sm:pt-[calc(var(--pin)-14px)]">
      <motion.article onPointerMove={brush} style={{ rotate: swing, transformOrigin: "50% 14px", background: step.paper ?? "#fdfbf4" }} className="relative rounded-[4px] p-5 pt-9 text-[#23211c] shadow-[0_1px_1px_rgb(0_0_0/0.12),0_14px_24px_-10px_rgb(0_0_0/0.35)]">
        {step.picture && <div className="mb-4 aspect-[5/3] overflow-hidden rounded-[2px]">{step.picture}</div>}
        <h3 className="text-lg font-semibold leading-tight tracking-tight">
          <span className="tabular-nums">{at + 1}. </span>
          {step.title}
        </h3>
        <p className="mt-2 text-pretty text-[15px] leading-relaxed text-[#23211c]/75">{step.text}</p>
        <span aria-hidden="true" className="absolute left-1/2 top-[5px] z-10 size-[18px] -translate-x-1/2 rounded-full shadow-[0_3px_4px_rgb(0_0_0/0.4)]" style={{ background: `radial-gradient(circle at 35% 30%, #ffffffcc, ${string} 42%, color-mix(in oklab, ${string}, black 35%))` }} />
      </motion.article>
    </motion.li>
  );
}

/**
 * Steps pinned to a wall and joined by one string. The string runs from pin to pin when the
 * section comes into view, and every note swings when the pointer brushes past.
 */
export default function PinnedStringSteps({ title, text, steps, string = "#d3382c", className }: PinnedStringStepsProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const wall = useRef<HTMLDivElement>(null);
  const shown = useInView(wall, { once: true, amount: 0.3 });
  const pins = steps.map((_, i) => ({ x: (i + 0.5) * 100, y: PINS[i % 2] }));
  // The string hangs through a little between two pins.
  const sag = pins.slice(1).map((p, i) => `Q${(p.x + pins[i].x) / 2} ${Math.max(p.y, pins[i].y) + 34} ${p.x} ${p.y}`).join(" ");

  return (
    <section aria-labelledby={`${id}-title`} className={cn("w-full max-w-6xl", className)}>
      <h2 id={`${id}-title`} className="max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
        {title}
      </h2>
      {text && <p className="mt-4 max-w-xl text-pretty text-lg text-muted-foreground">{text}</p>}
      <div ref={wall} className="relative mt-10">
        <ol className="grid gap-9 sm:grid-cols-[repeat(var(--n),minmax(0,1fr))] sm:gap-0 [&>li]:sm:px-3" style={{ "--n": steps.length } as CSSProperties}>
          {steps.map((s, i) => (
            <Note key={s.title} step={s} at={i} string={string} shown={shown} />
          ))}
        </ol>
        <motion.div aria-hidden="true" initial={false} animate={{ clipPath: shown ? "inset(-20px 0% -40px 0%)" : "inset(-20px 100% -40px 0%)" }} transition={{ duration: reduce ? 0 : 0.3 + steps.length * 0.3, ease: "easeInOut", delay: reduce ? 0 : 0.35 }} className="pointer-events-none absolute inset-x-0 top-0 hidden h-[130px] sm:block">
          <svg viewBox={`0 0 ${steps.length * 100} 130`} preserveAspectRatio="none" className="size-full overflow-visible drop-shadow-[0_3px_1px_rgb(0_0_0/0.22)]">
            <path d={`M-4 12 Q${pins[0].x / 2} ${pins[0].y + 22} ${pins[0].x} ${pins[0].y} ${sag} Q${pins[pins.length - 1].x + 32} ${pins[pins.length - 1].y + 26} ${steps.length * 100 + 4} 26`} fill="none" stroke={string} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </svg>
        </motion.div>
      </div>
    </section>
  );
}
