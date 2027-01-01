"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface BentoTile {
  id: string;
  title: string;
  description?: string;
  /** Any content for the tile's visual area. */
  children?: ReactNode;
  /** Columns spanned on large screens (of 4). */
  cols?: 1 | 2 | 3 | 4;
  /** Rows spanned on large screens. */
  rows?: 1 | 2;
  href?: string;
}

export interface HoverLiftBentoProps {
  tiles: BentoTile[];
  className?: string;
}

const COLS = { 1: "lg:col-span-1", 2: "lg:col-span-2", 3: "lg:col-span-3", 4: "lg:col-span-4" } as const;
const ROWS = { 1: "lg:row-span-1", 2: "lg:row-span-2" } as const;

/** A 4-column bento grid whose tiles lift, sharpen their shadow and reveal a hint on hover or focus; one column on phones. */
export default function HoverLiftBento({ tiles, className }: HoverLiftBentoProps) {
  const reduce = useReducedMotion();
  return (
    <ul className={cn("grid w-full auto-rows-[minmax(180px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {tiles.map((t, i) => {
        const body = (
          <>
            <div className="relative min-h-24 flex-1 overflow-hidden rounded-xl bg-muted/60">{t.children}</div>
            <div className="grid gap-1">
              <h3 className="text-sm font-semibold tracking-tight">{t.title}</h3>
              {t.description && <p className="text-sm leading-relaxed text-muted-foreground">{t.description}</p>}
            </div>
          </>
        );
        const cls = "group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm outline-none transition-[box-shadow,border-color] duration-300 hover:border-foreground/15 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring";
        return (
          <motion.li
            key={t.id}
            className={cn(COLS[t.cols ?? 1], ROWS[t.rows ?? 1], (t.cols ?? 1) >= 2 && "sm:col-span-2")}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
            whileHover={reduce ? undefined : { y: -4, transition: { type: "spring", stiffness: 300, damping: 22 } }}
          >
            {t.href ? (
              <a href={t.href} className={cls}>{body}</a>
            ) : (
              <article className={cls}>{body}</article>
            )}
          </motion.li>
        );
      })}
    </ul>
  );
}
