"use client";

import type { ComponentType, SVGProps } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ConnectedStep {
  title: string;
  description: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
}

export interface ConnectedStepsProps {
  eyebrow?: string;
  title: string;
  steps: ConnectedStep[];
  className?: string;
}

/**
 * "How it works" steps joined by a line that draws itself as the section scrolls in.
 * Horizontal on wide screens, vertical with the line down the left on phones.
 */
export default function ConnectedSteps({ eyebrow, title, steps, className }: ConnectedStepsProps) {
  const reduce = useReducedMotion();
  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-16", className)}>
      <div className="mx-auto max-w-2xl text-center">
        {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      </div>
      <ol className="relative mt-14 grid gap-10 md:grid-cols-[repeat(var(--n),minmax(0,1fr))] md:gap-6" style={{ ["--n" as string]: steps.length }}>
        {/* the connecting line: vertical on phones, horizontal from md up */}
        <span aria-hidden="true" className="absolute bottom-6 left-6 top-6 w-px bg-border md:bottom-auto md:left-[calc(50%/var(--n))] md:right-[calc(50%/var(--n))] md:top-6 md:h-px md:w-auto" />
        <motion.span
          aria-hidden="true"
          initial={reduce ? false : { scaleX: 0, scaleY: 0 }}
          whileInView={{ scaleX: 1, scaleY: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
          className="absolute bottom-6 left-6 top-6 w-px origin-top bg-foreground md:bottom-auto md:left-[calc(50%/var(--n))] md:right-[calc(50%/var(--n))] md:top-6 md:h-px md:w-auto md:origin-left"
        />
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.li
              key={s.title}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: reduce ? 0 : 0.2 + i * (1 / steps.length), ease: [0.16, 1, 0.3, 1] }}
              className="relative grid grid-cols-[3rem_1fr] gap-4 md:grid-cols-1 md:justify-items-center md:text-center"
            >
              <span className="relative z-10 grid size-12 place-items-center rounded-full border-2 border-foreground bg-background font-semibold tabular-nums">
                {Icon ? <Icon className="size-5" aria-hidden="true" /> : i + 1}
              </span>
              <div className="pt-1 md:pt-0">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Step {i + 1}</p>
                <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground text-pretty md:mx-auto md:max-w-60">{s.description}</p>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}
