"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ShuffleTile {
  id: string;
  src: string;
  alt: string;
}

export interface ShufflePhotoGridProps {
  tiles: ShuffleTile[];
  /** Seconds between shuffles. */
  every?: number;
  /** Copy shown beside the grid. */
  children?: ReactNode;
  className?: string;
}

function shuffled<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * A 4×4 grid of photos that reshuffles every few seconds, each tile gliding to its new spot
 * on a spring. Pair it with a headline to show off customers, team or work. Pauses on hover
 * and stays still for reduced motion.
 */
export default function ShufflePhotoGrid({ tiles, every = 3, children, className }: ShufflePhotoGridProps) {
  const [order, setOrder] = useState(tiles.slice(0, 16));
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || paused) return;
    const t = setInterval(() => setOrder((o) => shuffled(o)), every * 1000);
    return () => clearInterval(t);
  }, [reduce, paused, every]);

  return (
    <section className={cn("mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2", className)}>
      {children && <div>{children}</div>}
      <div className="grid aspect-square w-full grid-cols-4 grid-rows-4 gap-1.5 sm:gap-2" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {order.map((t) => (
          <motion.div key={t.id} layout={!reduce} transition={{ type: "spring", stiffness: 140, damping: 20 }} className="overflow-hidden rounded-lg bg-muted sm:rounded-xl">
            <img src={t.src} alt={t.alt} loading="lazy" className="size-full object-cover" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
