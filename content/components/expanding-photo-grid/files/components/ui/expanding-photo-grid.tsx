"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface PhotoGridCard {
  id: string;
  title: string;
  /** Short label above the title, e.g. a place or category. */
  eyebrow?: string;
  description: string;
  image: string;
  /** Wide cards take two columns on desktop. */
  wide?: boolean;
}

export interface ExpandingPhotoGridProps {
  cards?: PhotoGridCard[];
  className?: string;
  onOpenChange?: (card: PhotoGridCard | null) => void;
}

const DEFAULT_CARDS: PhotoGridCard[] = [
  {
    id: "dolomites",
    eyebrow: "Italy",
    title: "Dawn over the Dolomites",
    description:
      "A four-day hut-to-hut route through Alta Badia. Start before sunrise at Rifugio Lagazuoi and you will have the ridge to yourself as the light turns the limestone pink.",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80&auto=format&fit=crop",
    wide: true,
  },
  {
    id: "kyoto",
    eyebrow: "Japan",
    title: "Quiet lanes of Kyoto",
    description:
      "Walk Ninenzaka at 6 a.m. before the shops open. The stone steps, wooden machiya and soft temple bells feel like a different century.",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900&q=80&auto=format&fit=crop",
  },
  {
    id: "iceland",
    eyebrow: "Iceland",
    title: "Black sand at Reynisfjara",
    description:
      "Basalt columns, Atlantic swell and puffins in early summer. Keep well back from the waterline; the sneaker waves here are no joke.",
    image: "https://images.unsplash.com/photo-1476610182048-b716b8518aae?w=900&q=80&auto=format&fit=crop",
  },
  {
    id: "lisbon",
    eyebrow: "Portugal",
    title: "Golden hour in Lisbon",
    description:
      "Ride tram 28 up to Miradouro da Graça, grab a pastel de nata on the way, and watch the sun drop behind the 25 de Abril bridge.",
    image: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1200&q=80&auto=format&fit=crop",
    wide: true,
  },
];

/** A photo grid where each card grows into a detailed view with a shared layout animation. */
export default function ExpandingPhotoGrid({ cards = DEFAULT_CARDS, className, onOpenChange }: ExpandingPhotoGridProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const base = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastId = useRef<string | null>(null);
  const active = cards.find((c) => c.id === activeId) ?? null;

  const open = useCallback(
    (card: PhotoGridCard) => {
      lastId.current = card.id;
      setActiveId(card.id);
      onOpenChange?.(card);
    },
    [onOpenChange],
  );

  const close = useCallback(() => {
    setActiveId(null);
    onOpenChange?.(null);
  }, [onOpenChange]);

  useEffect(() => {
    if (!activeId) {
      const id = lastId.current;
      if (id) triggerRefs.current[id]?.focus({ preventScroll: true });
      return;
    }
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeId, close]);

  const transition = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 30 };

  return (
    <div className={cn("relative mx-auto w-full max-w-5xl p-4 sm:p-6", className)}>
      <LayoutGroup id={base}>
        <ul className="grid auto-rows-[220px] grid-cols-1 gap-4 sm:auto-rows-[260px] md:grid-cols-3">
          {cards.map((card) => (
            <li key={card.id} className={cn(card.wide && "md:col-span-2")}>
              <motion.button
                ref={(el) => {
                  triggerRefs.current[card.id] = el;
                }}
                type="button"
                layoutId={`${base}-card-${card.id}`}
                transition={transition}
                onClick={() => open(card)}
                aria-haspopup="dialog"
                aria-label={`Open ${card.title}`}
                className="group relative block size-full overflow-hidden rounded-3xl bg-muted text-left shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                style={{ visibility: activeId === card.id ? "hidden" : "visible" }}
              >
                <motion.img
                  layoutId={`${base}-img-${card.id}`}
                  transition={transition}
                  src={card.image}
                  alt=""
                  width={900}
                  height={600}
                  className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" aria-hidden />
                <motion.span
                  layoutId={`${base}-text-${card.id}`}
                  transition={transition}
                  className="absolute inset-x-0 bottom-0 block p-5"
                >
                  {card.eyebrow && (
                    <span className="block text-xs font-medium tracking-widest text-white/70 uppercase">{card.eyebrow}</span>
                  )}
                  <span className="mt-1 block text-lg font-semibold text-white sm:text-xl">{card.title}</span>
                </motion.span>
              </motion.button>
            </li>
          ))}
        </ul>

        <AnimatePresence>
          {active && (
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
              onClick={close}
              className="absolute inset-0 z-10 rounded-3xl bg-background/70 backdrop-blur-sm"
              aria-hidden
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {active && (
            <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center p-4 sm:p-8">
              <motion.div
                key={active.id}
                role="dialog"
                aria-modal="true"
                aria-labelledby={`${base}-title`}
                layoutId={`${base}-card-${active.id}`}
                transition={transition}
                className="pointer-events-auto relative flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-2xl"
              >
                <div className="relative h-56 shrink-0 sm:h-72">
                  <motion.img
                    layoutId={`${base}-img-${active.id}`}
                    transition={transition}
                    src={active.image}
                    alt={active.title}
                    width={1200}
                    height={800}
                    className="absolute inset-0 size-full object-cover"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" aria-hidden />
                  <motion.div layoutId={`${base}-text-${active.id}`} transition={transition} className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    {active.eyebrow && (
                      <span className="block text-xs font-medium tracking-widest text-white/70 uppercase">{active.eyebrow}</span>
                    )}
                    <h3 id={`${base}-title`} className="mt-1 text-xl font-semibold text-white sm:text-2xl">
                      {active.title}
                    </h3>
                  </motion.div>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={close}
                    aria-label="Close"
                    className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-black/40 text-white backdrop-blur outline-none transition-colors hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.15 }}
                  className="overflow-y-auto p-5 sm:p-6"
                >
                  <p className="text-[15px] leading-relaxed text-muted-foreground">{active.description}</p>
                </motion.div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
}
