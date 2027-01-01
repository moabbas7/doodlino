"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export interface VenetianSlide {
  src: string;
  alt: string;
  title: string;
  caption?: string;
}

export interface VenetianSlideshowProps {
  slides: VenetianSlide[];
  /** How many blades the picture is cut into. */
  blades?: number;
  /** Milliseconds a picture stays. 0 turns the automatic change off. */
  interval?: number;
  className?: string;
}

/**
 * A slideshow behind vertical blinds. The picture is cut into blades that turn one after the other,
 * and the next picture is printed on their backs. Buttons, arrow keys and swiping all work.
 */
export default function VenetianSlideshow({ slides, blades = 9, interval = 5200, className }: VenetianSlideshowProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const seen = useInView(root, { amount: 0.4 });
  const [turn, setTurn] = useState({ from: 0, to: 0, dir: 1, n: 0 });
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const start = useRef<number | null>(null);
  const run = interval > 0 && !paused && !held && !reduce && seen && slides.length > 1;

  const go = (by: number) => setTurn((t) => ({ from: t.to, to: (t.to + by + slides.length) % slides.length, dir: by > 0 ? 1 : -1, n: t.n + 1 }));

  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setTurn((q) => ({ from: q.to, to: (q.to + 1) % slides.length, dir: 1, n: q.n + 1 })), interval);
    return () => clearTimeout(t);
  }, [run, turn.n, interval, slides.length]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    go(e.key === "ArrowRight" ? 1 : -1);
  };

  const now = slides[turn.to];
  const face = (s: VenetianSlide, i: number) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={s.src} alt="" draggable={false} className="absolute top-0 h-full max-w-none object-cover" style={{ width: `${blades * 100}%`, left: `${-i * 100}%` }} />
  );
  const round = "grid size-11 place-items-center rounded-full bg-white/90 text-neutral-900 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/50";

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Pictures"
      onKeyDown={onKey}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onPointerDown={(e) => (start.current = e.clientX)}
      onPointerUp={(e) => {
        const by = start.current === null ? 0 : e.clientX - start.current;
        start.current = null;
        if (Math.abs(by) > 45) go(by < 0 ? 1 : -1);
      }}
      className={cn("relative aspect-[4/5] w-full touch-pan-y select-none overflow-hidden rounded-3xl bg-neutral-900 text-white sm:aspect-[16/10]", className)}
    >
      <p className="sr-only" aria-live={run ? "off" : "polite"}>
        {`${turn.to + 1} of ${slides.length}: ${now.title}. ${now.alt}`}
      </p>
      <div aria-hidden="true" key={turn.n} className="absolute inset-0 flex [perspective:1400px]">
        {Array.from({ length: blades }, (_, i) => (
          <motion.span
            key={i}
            className="relative h-full flex-1 [transform-style:preserve-3d]"
            initial={{ rotateY: turn.n && !reduce ? 0 : 180 * turn.dir }}
            animate={{ rotateY: 180 * turn.dir }}
            transition={{ duration: 0.85, delay: (turn.dir > 0 ? i : blades - 1 - i) * 0.055, ease: [0.6, 0, 0.2, 1] }}
          >
            <span className="absolute inset-y-0 -left-px -right-px overflow-hidden [backface-visibility:hidden]">{face(slides[turn.from], i)}</span>
            <span className="absolute inset-y-0 -left-px -right-px overflow-hidden [backface-visibility:hidden] [transform:rotateY(180deg)]">{face(now, i)}</span>
          </motion.span>
        ))}
      </div>
      {/* The next picture is fetched ahead, so no blade turns to an empty back. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={slides[(turn.to + 1) % slides.length].src} alt="" className="hidden" loading="eager" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent p-5 pt-28 sm:p-8 sm:pt-32">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <motion.div key={turn.to} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: turn.n && !reduce ? 0.45 : 0 }}>
            <p className="text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{now.title}</p>
            {now.caption && <p className="mt-1 text-sm text-white/80 sm:text-base">{now.caption}</p>}
          </motion.div>
          <div className="pointer-events-auto flex items-center gap-2">
            {interval > 0 && !reduce && (
              <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className={round}>
                {paused ? <Play className="size-4 fill-current" aria-hidden="true" /> : <Pause className="size-4 fill-current" aria-hidden="true" />}
              </button>
            )}
            <button type="button" onClick={() => go(-1)} aria-label="Previous picture" className={round}>
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next picture" className={round}>
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
