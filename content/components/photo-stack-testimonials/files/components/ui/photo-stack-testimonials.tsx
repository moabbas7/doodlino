"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  src: string;
}

export interface PhotoStackTestimonialsProps {
  testimonials?: Testimonial[];
  /** Milliseconds between slides; 0 turns autoplay off. */
  autoplay?: number;
  className?: string;
}

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=600&h=750&fit=crop&crop=faces&q=80`;

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "We replaced three tools with one afternoon of setup. The team stopped asking where things live, and our launches got calmer.",
    name: "Amira Hassan",
    role: "Head of Product, Lumen",
    src: photo("1494790108377-be9c29b29330"),
  },
  {
    quote: "The first release felt finished on day one. Every detail we would normally polish in week three was already there.",
    name: "Daniel Okafor",
    role: "CTO, Northwind Labs",
    src: photo("1507003211169-0a1dd7228f2d"),
  },
  {
    quote: "Our designers and engineers finally share one source of truth. Reviews take minutes now, not meetings.",
    name: "Sofia Marquez",
    role: "Design Lead, Parcel",
    src: photo("1438761681033-6461ffad8d80"),
  },
  {
    quote: "Support answered in under ten minutes, at 2 a.m., with a fix. That is the moment we decided to stay.",
    name: "Kenji Watanabe",
    role: "Founder, Tidewater",
    src: photo("1500648767791-00dcc994a43e"),
  },
];

// A stable, slight tilt per card so the stack looks hand-placed (no random values: no hydration mismatch).
const tilt = (i: number) => [-6, 4, -3, 7, -5, 3][i % 6];

export default function PhotoStackTestimonials({
  testimonials = DEFAULT_TESTIMONIALS,
  autoplay = 6000,
  className,
}: PhotoStackTestimonialsProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const count = testimonials.length;

  const go = useCallback((d: number) => setActive((a) => (a + d + count) % count), [count]);

  useEffect(() => {
    if (!autoplay || paused || reduce || count < 2) return;
    const t = window.setInterval(() => go(1), autoplay);
    return () => window.clearInterval(t);
  }, [autoplay, paused, reduce, count, go]);

  const current = testimonials[active];
  if (!current) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Customer testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className={cn("mx-auto grid w-full max-w-5xl items-center gap-12 px-4 py-14 md:grid-cols-2 md:gap-16", className)}
    >
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[320px]">
        {testimonials.map((t, i) => {
          const isActive = i === active;
          const depth = (i - active + count) % count;
          return (
            <motion.img
              key={t.src}
              src={t.src}
              alt={isActive ? `${t.name}, ${t.role}` : ""}
              aria-hidden={!isActive}
              draggable={false}
              loading={i === 0 ? "eager" : "lazy"}
              className="absolute inset-0 size-full rounded-3xl object-cover shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/5 select-none"
              initial={false}
              animate={{
                rotate: isActive ? 0 : tilt(i),
                scale: isActive ? 1 : 0.92 - Math.min(depth, 3) * 0.02,
                y: isActive ? 0 : 10 + Math.min(depth, 3) * 6,
                zIndex: isActive ? count + 1 : count - depth,
                opacity: depth > 3 ? 0 : 1,
              }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }}
            />
          );
        })}
      </div>

      <div className="flex min-h-[300px] flex-col justify-between" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.figure
            key={active}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <figcaption>
              <p className="text-xl font-semibold">{current.name}</p>
              <p className="text-sm text-muted-foreground">{current.role}</p>
            </figcaption>
            <blockquote className="mt-6 text-[clamp(1.1rem,2vw,1.35rem)] leading-relaxed text-foreground/85">
              {current.quote.split(" ").map((word, i) => (
                <motion.span
                  key={`${active}-${i}`}
                  className="inline-block"
                  initial={reduce ? false : { opacity: 0, filter: "blur(8px)", y: 4 }}
                  animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                  transition={{ duration: 0.25, delay: 0.02 * i, ease: "easeOut" }}
                >
                  {word}&nbsp;
                </motion.span>
              ))}
            </blockquote>
          </motion.figure>
        </AnimatePresence>

        <div className="mt-10 flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => go(-1)}
            className="group inline-flex size-11 items-center justify-center rounded-full border bg-card transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-0.5" />
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => go(1)}
            className="group inline-flex size-11 items-center justify-center rounded-full border bg-card transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" />
          </button>
          <span className="ml-2 text-sm text-muted-foreground tabular-nums">
            {active + 1} / {count}
          </span>
        </div>
      </div>
    </section>
  );
}
