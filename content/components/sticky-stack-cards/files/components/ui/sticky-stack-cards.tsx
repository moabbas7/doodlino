"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export interface StackCard {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  /** Background colour of the card. */
  tone?: string;
  action?: ReactNode;
}

export interface StickyStackCardsProps {
  cards: StackCard[];
  className?: string;
}

function Card({ card, i, total, progress }: { card: StackCard; i: number; total: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const start = i / total;
  // Cards already passed shrink a little so the stack reads as layers.
  const scale = useTransform(progress, [start, 1], [1, reduce ? 1 : 1 - (total - i) * 0.04]);
  return (
    <div className="sticky top-20 flex h-[70vh] min-h-[420px] items-start justify-center" style={{ paddingTop: i * 22 }}>
      <motion.article
        style={{ scale, backgroundColor: card.tone }}
        className="grid h-[420px] w-full max-w-4xl origin-top overflow-hidden rounded-3xl border bg-card shadow-xl md:grid-cols-2"
      >
        <div className="flex flex-col p-8">
          <span className="text-sm tabular-nums opacity-60">{String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
          <h3 className="mt-auto font-display text-3xl font-semibold tracking-tight">{card.title}</h3>
          <p className="mt-3 text-sm opacity-75 text-pretty">{card.description}</p>
          {card.action && <div className="mt-6">{card.action}</div>}
        </div>
        <div className="hidden overflow-hidden md:block">
          <img src={card.image} alt={card.imageAlt} className="size-full object-cover" />
        </div>
      </motion.article>
    </div>
  );
}

/** Cards that stick and stack as you scroll; earlier cards shrink back slightly under the newer ones. */
export default function StickyStackCards({ cards, className }: StickyStackCardsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref} className={cn("relative w-full px-4", className)}>
      {cards.map((c, i) => <Card key={c.title} card={c} i={i} total={cards.length} progress={scrollYProgress} />)}
    </div>
  );
}
