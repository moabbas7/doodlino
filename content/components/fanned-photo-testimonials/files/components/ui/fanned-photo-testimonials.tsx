"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FannedTestimonial {
  quote: string;
  name: string;
  role: string;
  avatar: string;
  rating?: number;
}

export interface FannedPhotoTestimonialsProps {
  testimonials: FannedTestimonial[];
  /** Seconds between slides; 0 turns autoplay off. */
  autoplay?: number;
  className?: string;
}

/** Testimonials with the speaker's photo fanned over the previous and next ones; the quote types in word by word. */
export default function FannedPhotoTestimonials({ testimonials, autoplay = 6, className }: FannedPhotoTestimonialsProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const n = testimonials.length;
  const go = useCallback((d: number) => setIndex((i) => (i + d + n) % n), [n]);

  useEffect(() => {
    if (!autoplay || paused || reduce || n < 2) return;
    const t = window.setTimeout(() => go(1), autoplay * 1000);
    return () => window.clearTimeout(t);
  }, [index, autoplay, paused, reduce, n, go]);

  if (!n) return null;
  const t = testimonials[index];

  const place = (i: number) => {
    const off = ((i - index + n + 1) % n) - 1; // -1 prev, 0 current, 1 next, else hidden
    if (off === 0) return { x: "0%", rotate: 0, scale: 1, opacity: 1, zIndex: 3 };
    if (off === -1) return { x: "-22%", rotate: -8, scale: 0.84, opacity: 0.75, zIndex: 2 };
    if (off === 1) return { x: "22%", rotate: 8, scale: 0.84, opacity: 0.75, zIndex: 2 };
    return { x: "0%", rotate: 0, scale: 0.7, opacity: 0, zIndex: 1 };
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Customer stories"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
      className={cn("mx-auto grid w-full max-w-5xl items-center gap-10 px-6 py-10 md:grid-cols-2 md:gap-16", className)}
    >
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[19rem]" aria-hidden="true">
        {testimonials.map((p, i) => (
          <motion.img
            key={p.name + i}
            src={p.avatar}
            alt=""
            draggable={false}
            initial={false}
            animate={place(i)}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 24 }}
            className="absolute inset-0 size-full rounded-3xl object-cover shadow-2xl ring-1 ring-black/5"
          />
        ))}
      </div>

      <figure className="grid gap-6" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -12 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
            className="grid gap-5"
          >
            {t.rating ? (
              <div className="flex gap-0.5" role="img" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, s) => (
                  <Star key={s} className={cn("size-4", s < t.rating! ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} aria-hidden="true" />
                ))}
              </div>
            ) : null}
            <blockquote className="text-pretty text-xl font-medium leading-relaxed sm:text-2xl">
              “
              {t.quote.split(" ").map((w, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, filter: reduce ? "none" : "blur(6px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  transition={{ delay: reduce ? 0 : 0.02 * i, duration: reduce ? 0 : 0.3 }}
                >
                  {w}{" "}
                </motion.span>
              ))}
              ”
            </blockquote>
            <figcaption>
              <p className="font-semibold">{t.name}</p>
              <p className="text-sm text-muted-foreground">{t.role}</p>
            </figcaption>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="Previous story" className="grid size-11 place-items-center rounded-full border bg-card transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next story" className="grid size-11 place-items-center rounded-full bg-foreground text-background transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
          <span className="ml-2 text-sm tabular-nums text-muted-foreground">
            {index + 1} / {n}
          </span>
        </div>
      </figure>
    </section>
  );
}
