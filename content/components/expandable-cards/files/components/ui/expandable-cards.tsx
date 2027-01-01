"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ExpandableCard {
  id: string;
  title: string;
  tag: string;
  image: string;
  summary: string;
  body: string;
}

const DEFAULTS: ExpandableCard[] = [
  {
    id: "hunza",
    title: "Hunza in autumn",
    tag: "Travel",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80&auto=format&fit=crop",
    summary: "Apricot orchards turn gold against the Karakoram.",
    body: "Late October is the quiet week: the poplars are yellow, the orchards are red and the passes are still open. Stay in Karimabad, walk to Altit at sunrise and keep an afternoon for Attabad Lake.",
  },
  {
    id: "desk",
    title: "A desk that works",
    tag: "Workspace",
    image: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&q=80&auto=format&fit=crop",
    summary: "Light, one screen, and nothing you do not use daily.",
    body: "Put the monitor an arm's length away with the top at eye level. Keep one notebook and one pen. Everything else lives in a drawer until the day you actually need it.",
  },
  {
    id: "coffee",
    title: "Slow coffee",
    tag: "Food",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&q=80&auto=format&fit=crop",
    summary: "Fifteen grams, two hundred fifty millilitres, four minutes.",
    body: "Grind medium-coarse, bloom with a splash of water for thirty seconds, then pour in slow circles. Taste it black once before you reach for sugar. You may not need it.",
  },
];

/** Cards that grow into a full detail view with a shared-layout animation, and shrink back on close or Escape. */
export function ExpandableCards({ items = DEFAULTS, className }: { items?: ExpandableCard[]; className?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const current = items.find((c) => c.id === open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={cn("w-full max-w-5xl", className)}>
      <ul className="grid gap-4 sm:grid-cols-3">
        {items.map((c) => (
          <motion.li key={c.id} layoutId={`card-${c.id}`} className="overflow-hidden rounded-3xl border bg-card" style={{ borderRadius: 24 }}>
            <button type="button" onClick={() => setOpen(c.id)} className="group block w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <motion.div layoutId={`img-${c.id}`} className="relative aspect-[4/3] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </motion.div>
              <div className="p-5">
                <motion.span layoutId={`tag-${c.id}`} className="inline-block text-xs font-medium text-muted-foreground">
                  {c.tag}
                </motion.span>
                <motion.h3 layoutId={`title-${c.id}`} className="mt-1 text-lg font-semibold">
                  {c.title}
                </motion.h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.summary}</p>
              </div>
            </button>
          </motion.li>
        ))}
      </ul>

      <AnimatePresence>
        {current && (
          <>
            <motion.div
              key="scrim"
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(null)}
            />
            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
              <motion.div
                layoutId={`card-${current.id}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={`title-${current.id}`}
                className="pointer-events-auto relative w-full max-w-lg overflow-hidden border bg-card shadow-2xl"
                style={{ borderRadius: 28 }}
              >
                <motion.div layoutId={`img-${current.id}`} className="relative aspect-[16/10] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={current.image} alt="" className="size-full object-cover" />
                </motion.div>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setOpen(null)}
                  aria-label="Close"
                  className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
                >
                  <X className="size-4" />
                </button>
                <div className="p-6">
                  <motion.span layoutId={`tag-${current.id}`} className="inline-block text-xs font-medium text-muted-foreground">
                    {current.tag}
                  </motion.span>
                  <motion.h3 layoutId={`title-${current.id}`} id={`title-${current.id}`} className="mt-1 text-2xl font-semibold">
                    {current.title}
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: 0.15 } }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    className="mt-3 leading-relaxed text-muted-foreground"
                  >
                    {current.body}
                  </motion.p>
                  <motion.a
                    href="#"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: 0.25 } }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    Read the full story <ArrowUpRight className="size-4" />
                  </motion.a>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ExpandableCards;
