"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BentoPhoto {
  id: string;
  src: string;
  /** Small version for the strip. Defaults to `src`. */
  thumb?: string;
  alt: string;
  title: string;
  place?: string;
  /** Room it takes in the grid. */
  size?: "small" | "wide" | "tall" | "big";
}

export interface ZoomBentoGalleryProps {
  photos: BentoPhoto[];
  className?: string;
}

const SPAN = { small: "", wide: "col-span-2", tall: "row-span-2", big: "col-span-2 row-span-2" };

/**
 * A mosaic of photos. Press one and it grows out of its tile to fill the gallery, with the others
 * lined up in a strip underneath. Swipe, use the arrow keys or the strip to move on; Escape or a
 * swipe down puts it back in its place.
 */
export default function ZoomBentoGallery({ photos, className }: ZoomBentoGalleryProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const [way, setWay] = useState(0);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const close = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 320, damping: 34 };
  const isOpen = open !== null;

  useEffect(() => {
    if (isOpen) close.current?.focus({ preventScroll: true });
  }, [isOpen]);

  useEffect(() => {
    if (open === null) return;
    const box = strip.current;
    const el = box?.children[open] as HTMLElement | undefined;
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }, [open, reduce]);

  const go = (by: number) => {
    setWay(by);
    setOpen((o) => (o === null ? o : (o + by + photos.length) % photos.length));
  };
  const shut = () => {
    const was = open;
    setWay(0);
    setOpen(null);
    if (was !== null) requestAnimationFrame(() => tiles.current[was]?.focus({ preventScroll: true }));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") return shut();
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      go(e.key === "ArrowRight" ? 1 : -1);
    } else if (e.key === "Tab") {
      const all = [...e.currentTarget.querySelectorAll<HTMLElement>("button")];
      const edge = e.shiftKey ? all[0] : all[all.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? all[all.length - 1] : all[0]).focus();
      }
    }
  };

  const now = open === null ? null : photos[open];
  const round = "grid size-11 place-items-center rounded-full bg-white/90 text-neutral-900 shadow-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40";

  return (
    <div className={cn("relative isolate w-full", className)}>
      <ul inert={isOpen} className="grid auto-rows-[9.5rem] grid-cols-2 gap-2.5 [grid-auto-flow:dense] sm:auto-rows-[11rem] sm:grid-cols-4 sm:gap-3">
        {photos.map((p, i) => (
          <li key={p.id} className={SPAN[p.size ?? "small"]}>
            <button
              ref={(el) => {
                tiles.current[i] = el;
              }}
              type="button"
              aria-haspopup="dialog"
              aria-label={`Open ${p.title}`}
              onClick={() => {
                setWay(0);
                setOpen(i);
              }}
              className="group relative block size-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <motion.span layoutId={reduce ? undefined : `${id}-${p.id}`} transition={spring} style={{ borderRadius: 16 }} className="absolute inset-0 overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.alt} loading="lazy" className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none" />
              </motion.span>
              <span className="absolute inset-x-0 bottom-0 rounded-b-2xl bg-linear-to-t from-black/65 to-transparent p-3.5 pt-12 text-left text-sm font-semibold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">{p.title}</span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {now && open !== null && (
          <motion.div
            key="viewer"
            role="dialog"
            aria-modal="true"
            aria-label={now.title}
            onKeyDown={onKey}
            className="absolute inset-0 z-10 flex min-h-[26rem] flex-col gap-2.5 sm:gap-3"
          >
            <motion.div aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }} className="absolute -inset-1 -z-10 rounded-[1.25rem] bg-background/85 backdrop-blur-md" />
            <div className="relative min-h-0 flex-1">
              <AnimatePresence initial={false} custom={way}>
                <motion.div
                  key={now.id}
                  layoutId={reduce ? undefined : `${id}-${now.id}`}
                  custom={way}
                  variants={{ in: (w: number) => (w && !reduce ? { opacity: 0, x: w * 60 } : { opacity: 1 }), at: { opacity: 1, x: 0 }, out: (w: number) => (w && !reduce ? { opacity: 0, x: w * -60 } : { opacity: 0 }) }}
                  initial="in"
                  animate="at"
                  exit="out"
                  transition={spring}
                  style={{ borderRadius: 20 }}
                  drag={reduce ? false : true}
                  dragDirectionLock
                  dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                  dragElastic={0.35}
                  onDragEnd={(_, d) => {
                    if (d.offset.y > 90) shut();
                    else if (Math.abs(d.offset.x) > 60) go(d.offset.x < 0 ? 1 : -1);
                  }}
                  className="absolute inset-0 cursor-grab overflow-hidden bg-muted active:cursor-grabbing"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={now.src} alt={now.alt} draggable={false} className="size-full object-cover" />
                </motion.div>
              </AnimatePresence>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2, delay: reduce ? 0 : 0.12 }} className="pointer-events-none absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[20px]">
                <div className="flex justify-end p-3 sm:p-4">
                  <button ref={close} type="button" onClick={shut} aria-label="Close" className={cn(round, "pointer-events-auto")}>
                    <X className="size-5" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex items-end justify-between gap-4 bg-linear-to-t from-black/70 to-transparent p-4 pt-20 text-white sm:p-6 sm:pt-24">
                  <p aria-live="polite">
                    <span className="block text-xl font-semibold leading-tight tracking-tight sm:text-2xl">{now.title}</span>
                    {now.place && <span className="text-sm text-white/80">{now.place}</span>}
                  </p>
                  <span className="pointer-events-auto flex shrink-0 gap-2">
                    <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={round}>
                      <ArrowLeft className="size-5" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => go(1)} aria-label="Next photo" className={round}>
                      <ArrowRight className="size-5" aria-hidden="true" />
                    </button>
                  </span>
                </div>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, y: reduce ? 0 : 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : 20 }} transition={{ duration: reduce ? 0 : 0.25 }}>
              <div ref={strip} className="flex justify-start gap-2 overflow-x-auto p-1 [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden">
                {photos.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={p.title}
                    aria-current={i === open}
                    onClick={() => {
                      setWay(i > open ? 1 : -1);
                      setOpen(i);
                    }}
                    className={cn("h-12 shrink-0 overflow-hidden rounded-lg transition-[width,opacity] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", i === open ? "w-20 opacity-100" : "w-12 opacity-50 hover:opacity-90")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.thumb ?? p.src} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
