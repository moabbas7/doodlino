"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Circle } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";

export interface HeroAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface FloatingPillsHeroProps {
  /** Small label in the pill above the headline. */
  badge?: string;
  /** First headline line. */
  title?: string;
  /** Second headline line, drawn with a soft gradient. */
  highlight?: string;
  description?: string;
  primaryAction?: HeroAction;
  secondaryAction?: HeroAction;
  className?: string;
}

interface Shape {
  className: string;
  width: number;
  height: number;
  rotate: number;
  gradient: string;
  delay: number;
}

const SHAPES: Shape[] = [
  {
    className: "left-[-12%] top-[14%] md:left-[-4%] md:top-[18%]",
    width: 600,
    height: 140,
    rotate: 12,
    gradient: "from-indigo-500/25",
    delay: 0.3,
  },
  {
    className: "right-[-8%] top-[68%] md:right-[0%] md:top-[72%]",
    width: 500,
    height: 120,
    rotate: -15,
    gradient: "from-rose-500/25",
    delay: 0.5,
  },
  {
    className: "left-[4%] bottom-[6%] md:left-[10%] md:bottom-[8%]",
    width: 300,
    height: 80,
    rotate: -8,
    gradient: "from-violet-500/25",
    delay: 0.4,
  },
  {
    className: "right-[14%] top-[8%] md:right-[18%] md:top-[12%]",
    width: 200,
    height: 60,
    rotate: 20,
    gradient: "from-amber-500/25",
    delay: 0.6,
  },
  {
    className: "left-[22%] top-[4%] md:left-[26%] md:top-[8%]",
    width: 150,
    height: 40,
    rotate: -25,
    gradient: "from-cyan-500/25",
    delay: 0.7,
  },
];

function Pill({ shape, still }: { shape: Shape; still: boolean }) {
  return (
    <motion.div
      aria-hidden
      className={cn("absolute", shape.className)}
      initial={still ? false : { opacity: 0, y: -150, rotate: shape.rotate - 15 }}
      animate={{ opacity: 1, y: 0, rotate: shape.rotate }}
      transition={{ duration: 2.4, delay: shape.delay, ease: [0.23, 0.86, 0.39, 0.96], opacity: { duration: 1.2 } }}
    >
      <motion.div
        animate={still ? undefined : { y: [0, 15, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        style={{ width: shape.width, height: shape.height }}
        className="relative max-w-[90vw]"
      >
        <div
          className={cn(
            "absolute inset-0 rounded-full border-2 border-foreground/[0.08] bg-gradient-to-r to-transparent backdrop-blur-[2px]",
            "shadow-[0_8px_32px_0_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_0_rgba(255,255,255,0.06)]",
            "after:absolute after:inset-0 after:rounded-full after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.25),transparent_70%)] dark:after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.12),transparent_70%)]",
            shape.gradient,
          )}
        />
      </motion.div>
    </motion.div>
  );
}

function ActionLink({ action, primary }: { action: HeroAction; primary?: boolean }) {
  const cls = cn(
    "inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold transition-all outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]",
    primary
      ? "bg-foreground text-background shadow-lg shadow-foreground/10 hover:opacity-90"
      : "border border-border bg-background/60 text-foreground backdrop-blur hover:bg-accent",
  );
  const inner = (
    <>
      {action.label}
      {primary && <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-0.5" aria-hidden />}
    </>
  );
  if (action.href) {
    return (
      <a href={action.href} onClick={action.onClick} className={cn("group/cta", cls)}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={action.onClick} className={cn("group/cta", cls)}>
      {inner}
    </button>
  );
}

/**
 * A full-height landing hero with glassy, colour-tinted pills that drop in and float slowly
 * behind a gradient headline, supporting copy and two calls to action.
 */
export default function FloatingPillsHero({
  badge = "Kinetic UI 2.0",
  title = "Build interfaces",
  highlight = "people remember",
  description = "Composable, accessible blocks with motion built in. Go from blank canvas to a polished launch page in an afternoon.",
  primaryAction = { label: "Start for free", href: "#" },
  secondaryAction = { label: "Browse components", href: "#" },
  className,
}: FloatingPillsHeroProps) {
  const reduce = useReducedMotion();
  const still = Boolean(reduce);
  const headingId = useId();

  const fade = (i: number) =>
    still
      ? {}
      : {
          initial: { opacity: 0, y: 30 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1, delay: 0.5 + i * 0.2, ease: [0.25, 0.4, 0.25, 1] as const },
        };

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "relative isolate flex min-h-svh w-full items-center justify-center overflow-hidden bg-background text-foreground",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-gradient-to-br from-indigo-500/[0.06] via-transparent to-rose-500/[0.06] blur-3xl"
      />
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        {SHAPES.map((s, i) => (
          <Pill key={i} shape={s} still={still} />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-5 py-24 text-center">
        <motion.div
          {...fade(0)}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3.5 py-1.5 backdrop-blur md:mb-10"
        >
          <Circle className="size-2 fill-rose-500/80 text-rose-500/80" aria-hidden />
          <span className="text-sm tracking-wide text-muted-foreground">{badge}</span>
        </motion.div>

        <motion.h1
          id={headingId}
          {...fade(1)}
          className="text-[clamp(2.5rem,8vw,5.75rem)] leading-[1.02] font-bold tracking-tight text-balance"
        >
          <span className="bg-gradient-to-b from-foreground to-foreground/70 bg-clip-text text-transparent">{title}</span>
          <br />
          <span className="bg-gradient-to-r from-indigo-500 via-foreground/90 to-rose-500 bg-clip-text text-transparent dark:from-indigo-300 dark:to-rose-300">
            {highlight}
          </span>
        </motion.h1>

        <motion.p
          {...fade(2)}
          className="mx-auto mt-6 max-w-xl text-[clamp(1rem,1.6vw,1.2rem)] leading-relaxed font-light text-pretty text-muted-foreground"
        >
          {description}
        </motion.p>

        <motion.div {...fade(3)} className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          {primaryAction && <ActionLink action={primaryAction} primary />}
          {secondaryAction && <ActionLink action={secondaryAction} />}
        </motion.div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-background via-transparent to-background/80"
      />
    </section>
  );
}
