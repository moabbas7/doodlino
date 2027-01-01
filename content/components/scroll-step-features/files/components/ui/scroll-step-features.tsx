"use client";

import { useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface StepFeature {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  description: string;
  /** Picture or any element shown on the visual side while this step is active. */
  visual: ReactNode;
}

export interface ScrollStepFeaturesProps {
  eyebrow?: string;
  title: string;
  features: StepFeature[];
  className?: string;
}

/**
 * A feature section where each step lights up as it reaches the middle of the screen and
 * swaps the visual beside it. On phones each step carries its own visual, stacked.
 * Steps are also buttons, so keyboard users can pick one directly.
 */
export default function ScrollStepFeatures({ eyebrow, title, features, className }: ScrollStepFeaturesProps) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();

  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-16", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      </div>
      <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-16">
        <ol className="grid gap-4 md:gap-0">
          {features.map((f, i) => {
            const on = i === active;
            const Icon = f.icon;
            return (
              <motion.li key={f.title} onViewportEnter={() => setActive(i)} viewport={{ margin: "-45% 0px -45% 0px" }} className="md:py-10">
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={on}
                  className={cn("grid w-full grid-cols-[auto_1fr] gap-4 rounded-2xl p-4 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring md:p-5", on ? "bg-muted" : "md:opacity-50 md:hover:opacity-80")}
                >
                  <span className={cn("grid size-10 place-items-center rounded-xl border transition-colors", on ? "border-foreground bg-foreground text-background" : "border-border bg-card")}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-xs font-medium tabular-nums text-muted-foreground">Step {i + 1}</span>
                    <span className="mt-0.5 block text-lg font-semibold">{f.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground text-pretty">{f.description}</span>
                  </span>
                </button>
                <div className="mt-4 overflow-hidden rounded-2xl border bg-card md:hidden">{f.visual}</div>
              </motion.li>
            );
          })}
        </ol>
        <div className="hidden md:block">
          <div className="sticky top-24 aspect-[4/5] overflow-hidden rounded-3xl border bg-card shadow-sm">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, y: -16, scale: 0.98 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                {features[active]?.visual}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
