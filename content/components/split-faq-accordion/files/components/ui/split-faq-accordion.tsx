"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqEntry {
  question: string;
  answer: ReactNode;
}

export interface SplitFaqAccordionProps {
  title?: string;
  intro?: ReactNode;
  items: FaqEntry[];
  /** Allow more than one answer open at a time. */
  multiple?: boolean;
  /** Index opened at first; -1 for none. */
  defaultOpen?: number;
  className?: string;
}

/**
 * An FAQ section: heading and intro on the left, an accessible accordion on the right.
 * Headers are real buttons with aria-expanded; arrow keys, Home and End move between them.
 */
export default function SplitFaqAccordion({ title = "Frequently asked questions", intro, items, multiple = false, defaultOpen = 0, className }: SplitFaqAccordionProps) {
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen >= 0 ? [defaultOpen] : []));
  const reduce = useReducedMotion();
  const base = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const toggle = (i: number) =>
    setOpen((cur) => {
      const next = new Set(multiple ? cur : cur.has(i) ? [i] : []);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  const onKey = (e: KeyboardEvent, i: number) => {
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    buttons.current[(map[e.key]! + items.length) % items.length]?.focus();
  };

  return (
    <section className={cn("mx-auto grid w-full max-w-5xl gap-10 px-4 py-16 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-16", className)}>
      <div className="md:sticky md:top-24 md:self-start">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
        {intro && <div className="mt-4 text-muted-foreground text-pretty">{intro}</div>}
      </div>
      <div className="divide-y divide-border border-y border-border">
        {items.map((it, i) => {
          const isOpen = open.has(i);
          return (
            <div key={i}>
              <h3>
                <button
                  ref={(el) => { buttons.current[i] = el; }}
                  id={`${base}-q${i}`}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${base}-a${i}`}
                  onClick={() => toggle(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className="flex w-full items-center justify-between gap-6 rounded-md py-5 text-left font-medium outline-none transition-colors hover:text-foreground/80 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {it.question}
                  <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 28 }} className="grid size-7 flex-none place-items-center rounded-full border border-border">
                    <Plus className="size-4" aria-hidden="true" />
                  </motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`${base}-a${i}`}
                    role="region"
                    aria-labelledby={`${base}-q${i}`}
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduce ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-5 pr-12 text-muted-foreground text-pretty">{it.answer}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
