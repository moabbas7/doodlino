"use client";

import { motion, useReducedMotion } from "motion/react";
import { CircleCheck, Plug, Rocket, Settings2, type LucideIcon } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";

export interface ProcessStep {
  /** Shown in the badge; defaults to the step's position. */
  number?: number | string;
  title: string;
  description: string;
  icon?: LucideIcon;
}

export interface ConnectedStepsProcessProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  steps?: ProcessStep[];
  className?: string;
}

const DEFAULT_STEPS: ProcessStep[] = [
  {
    title: "Connect your stack",
    description: "Link your repo and cloud account in one click. We detect frameworks and env files automatically.",
    icon: Plug,
  },
  {
    title: "Tune your pipeline",
    description: "Pick regions, preview rules and alerts. Sensible defaults mean most teams change nothing.",
    icon: Settings2,
  },
  {
    title: "Ship on every push",
    description: "Each commit builds in under a minute and gets its own preview URL to share with the team.",
    icon: Rocket,
  },
  {
    title: "Promote with confidence",
    description: "Checks pass, reviewers approve, and production updates with zero downtime and instant rollback.",
    icon: CircleCheck,
  },
];

/** A step-by-step process section: horizontal with a connecting line on desktop, vertical rail on mobile. */
export default function ConnectedStepsProcess({
  eyebrow = "How it works",
  title = "From first commit to production in four steps",
  subtitle = "No YAML marathons or week-long setup. Here is what the first afternoon looks like.",
  steps = DEFAULT_STEPS,
  className,
}: ConnectedStepsProcessProps) {
  const reduce = useReducedMotion();
  const headingId = useId();
  const count = Math.max(steps.length, 1);

  return (
    <section
      aria-labelledby={headingId}
      className={cn("w-full bg-background px-5 py-16 text-foreground sm:px-8 sm:py-20", className)}
    >
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          {eyebrow && (
            <p className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              {eyebrow}
            </p>
          )}
          <h2 id={headingId} className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {title}
          </h2>
          {subtitle && <p className="mt-4 text-base text-pretty text-muted-foreground">{subtitle}</p>}
        </header>

        <div className="relative mt-14">
          {/* Desktop connecting line, running between the first and last badge centres. */}
          <div
            aria-hidden
            className="absolute top-6 hidden h-px bg-border lg:block"
            style={{ left: `${50 / count}%`, right: `${50 / count}%` }}
          >
            <motion.div
              className="h-full origin-left bg-primary"
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <ol className="relative flex flex-col gap-0 lg:grid lg:gap-6" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
            {steps.map((step, i) => {
              const Icon = step.icon;
              const last = i === steps.length - 1;
              return (
                <motion.li
                  key={step.title}
                  className="group relative flex gap-5 pb-10 last:pb-0 lg:flex-col lg:items-center lg:gap-0 lg:pb-0 lg:text-center"
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.5, delay: reduce ? 0 : 0.15 * i, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Mobile vertical rail. */}
                  {!last && (
                    <span aria-hidden className="absolute top-12 bottom-0 left-6 w-px -translate-x-1/2 bg-border lg:hidden" />
                  )}
                  <div className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full border border-border bg-card text-sm font-semibold text-card-foreground shadow-sm ring-4 ring-background transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <span aria-hidden>{step.number ?? String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="min-w-0 flex-1 pt-1 lg:mt-6 lg:pt-0">
                    <div className="rounded-2xl border border-border bg-card p-5 text-left text-card-foreground shadow-sm transition-shadow group-hover:shadow-md lg:h-full">
                      {Icon && (
                        <span className="mb-4 inline-grid size-10 place-items-center rounded-lg bg-muted text-foreground">
                          <Icon className="size-5" aria-hidden />
                        </span>
                      )}
                      <h3 className="text-base font-semibold tracking-tight">
                        <span className="sr-only">Step {i + 1}: </span>
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
