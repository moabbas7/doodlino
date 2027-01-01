"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TimelineEvent {
  /** Short date label shown in the sticky column, e.g. "Mar 2025". */
  date: string;
  title: string;
  description: string;
  /** Optional extra content such as images or a list. */
  content?: ReactNode;
  /** ISO date for the machine-readable <time> element. */
  dateTime?: string;
}

export interface ScrollBeamTimelineProps {
  eyebrow?: string;
  heading?: string;
  intro?: string;
  events?: TimelineEvent[];
  className?: string;
}

const DEFAULT_EVENTS: TimelineEvent[] = [
  {
    date: "Jan 2023",
    dateTime: "2023-01",
    title: "Two people, one spare room",
    description: "We started Fieldnote to fix our own messy research notes. The first version was a single page that synced across two laptops.",
  },
  {
    date: "Sep 2023",
    dateTime: "2023-09",
    title: "Public beta and 4,000 sign-ups",
    description: "Opened the doors with shared notebooks and offline mode. Most people came from one honest launch post.",
  },
  {
    date: "Apr 2024",
    dateTime: "2024-04",
    title: "Seed round and a real office",
    description: "Raised $3.2M to grow the team to twelve and moved into a small studio by the canal.",
  },
  {
    date: "Feb 2025",
    dateTime: "2025-02",
    title: "Fieldnote for Teams",
    description: "Launched workspaces, roles and audit logs. More than 600 companies switched over in the first quarter.",
  },
];

export default function ScrollBeamTimeline({
  eyebrow = "Our story",
  heading = "From side project to the notebook teams trust",
  intro = "A short history of how we got here, one milestone at a time.",
  events = DEFAULT_EVENTS,
  className,
}: ScrollBeamTimelineProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const headingId = useId();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 60%", "end 60%"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const progress = reduce ? scrollYProgress : smooth;
  const glowOpacity = useTransform(progress, [0, 0.05, 1], [0, 1, 1]);

  return (
    <section aria-labelledby={headingId} className={cn("w-full bg-background text-foreground", className)}>
      <div className="mx-auto max-w-5xl px-5 pt-20 pb-10 sm:px-8 sm:pt-28">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">{eyebrow}</p>
        <h2 id={headingId} className="mt-3 max-w-2xl text-[clamp(1.8rem,4.5vw,3rem)] leading-[1.08] font-semibold tracking-tight text-balance">
          {heading}
        </h2>
        <p className="mt-4 max-w-xl text-pretty text-muted-foreground">{intro}</p>
      </div>

      <div className="mx-auto max-w-5xl px-5 pb-28 sm:px-8">
        <ol ref={listRef} className="relative">
          {/* track */}
          <span aria-hidden className="absolute top-0 bottom-0 left-[15px] w-px bg-border md:left-[219px]" />
          {/* beam */}
          <motion.span
            aria-hidden
            style={{ scaleY: progress, opacity: glowOpacity }}
            className="absolute top-0 bottom-0 left-[14px] w-[3px] origin-top rounded-full bg-gradient-to-b from-primary/0 via-primary to-primary md:left-[218px]"
          >
            <span className="absolute -bottom-1 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_16px_4px] shadow-primary/40" />
          </motion.span>

          {events.map((ev, i) => (
            <li key={ev.title + i} className="relative grid gap-3 pb-16 last:pb-4 md:grid-cols-[200px_1fr] md:gap-10">
              <span aria-hidden className="absolute top-2.5 left-[9px] z-20 size-[13px] rounded-full border-2 border-background bg-muted-foreground/50 ring-1 ring-border md:top-3 md:left-[213px]" />
              <div className="md:sticky md:top-24 md:self-start">
                <time
                  dateTime={ev.dateTime}
                  className="sticky top-4 z-10 block bg-background/85 py-1 pl-10 text-lg font-semibold tracking-tight text-muted-foreground backdrop-blur md:static md:bg-transparent md:pl-0 md:text-right md:text-2xl md:backdrop-blur-none"
                >
                  {ev.date}
                </time>
              </div>
              <motion.article
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="pl-10 md:pl-6"
              >
                <div className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
                  <h3 className="text-lg font-semibold tracking-tight">{ev.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">{ev.description}</p>
                  {ev.content && <div className="mt-5">{ev.content}</div>}
                </div>
              </motion.article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
