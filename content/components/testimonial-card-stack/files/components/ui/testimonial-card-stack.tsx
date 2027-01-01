"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  avatar: string;
  rating?: number;
}

const DEFAULTS: Testimonial[] = [
  {
    quote: "We replaced three spreadsheets and a WhatsApp group with one dashboard. Bookings stopped slipping through overnight.",
    name: "Ayesha Khan",
    role: "Operations lead, Lahore Clinics",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop&crop=faces",
    rating: 5,
  },
  {
    quote: "The handoff was the cleanest I have seen. Every screen had states for loading, empty and error before we asked.",
    name: "Daniel Ortiz",
    role: "CTO, Fieldnote",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&fit=crop&crop=faces",
    rating: 5,
  },
  {
    quote: "Our AI agent now answers leads in under a minute. Sales calls went up the week it went live.",
    name: "Sara Malik",
    role: "Founder, Sahar Realty",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=160&h=160&fit=crop&crop=faces",
    rating: 5,
  },
  {
    quote: "Small details everywhere: the counters roll, the drawers spring, and nothing ever jumps when data loads.",
    name: "Omar Siddiqui",
    role: "Product designer, Tabeer",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&h=160&fit=crop&crop=faces",
    rating: 4,
  },
];

const SWIPE = 120;

function Card({ t, depth, onSwipe }: { t: Testimonial; depth: number; onSwipe: (dir: 1 | -1) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-14, 14]);
  const top = depth === 0;

  const end = (_: unknown, info: PanInfo) => {
    const power = info.offset.x + info.velocity.x * 0.2;
    if (Math.abs(power) > SWIPE) onSwipe(power > 0 ? 1 : -1);
  };

  return (
    <motion.figure
      className={cn(
        "absolute inset-0 flex flex-col justify-between rounded-3xl border bg-card p-7 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)] select-none",
        top ? "cursor-grab active:cursor-grabbing" : "pointer-events-none",
      )}
      style={{ x: top ? x : 0, rotate: top ? rotate : 0, zIndex: 10 - depth }}
      custom={depth}
      variants={{
        enter: { scale: 0.85, y: 48, opacity: 0 },
        rest: (d: number) => ({ scale: 1 - d * 0.05, y: d * 16, opacity: d > 2 ? 0 : 1 - d * 0.15 }),
        // while leaving, `custom` comes from AnimatePresence and holds the swipe direction
        leave: (dir: number) => ({ x: dir * 440, opacity: 0, rotate: dir * 18, transition: { duration: 0.35, ease: "easeIn" } }),
      }}
      initial="enter"
      animate="rest"
      exit="leave"
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      drag={top ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.6}
      onDragEnd={end}
      aria-hidden={!top}
    >
      <div>
        <div className="flex gap-0.5" aria-label={`${t.rating ?? 5} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} className={cn("size-4", i < (t.rating ?? 5) ? "fill-[#f5b301] text-[#f5b301]" : "text-muted-foreground/40")} />
          ))}
        </div>
        <blockquote className="mt-5 text-lg leading-relaxed font-medium text-pretty">“{t.quote}”</blockquote>
      </div>
      <figcaption className="mt-6 flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={t.avatar} alt="" draggable={false} className="size-11 rounded-full object-cover ring-2 ring-background" />
        <div>
          <div className="font-semibold">{t.name}</div>
          <div className="text-sm text-muted-foreground">{t.role}</div>
        </div>
      </figcaption>
    </motion.figure>
  );
}

/** A deck of testimonial cards: drag or swipe the top one away and the deck springs forward. */
export function TestimonialCardStack({ items = DEFAULTS, className }: { items?: Testimonial[]; className?: string }) {
  // Each card keeps a generation number; a swiped card leaves and comes back at the end as a new key.
  const [deck, setDeck] = useState(() => items.map((_, i) => ({ idx: i, gen: 0 })));
  const [dir, setDir] = useState(1);

  const next = (d: number = 1) => {
    setDir(d);
    setDeck(([first, ...rest]) => [...rest, { idx: first.idx, gen: first.gen + 1 }]);
  };
  const prev = () => {
    setDir(-1);
    setDeck((dk) => {
      const last = dk[dk.length - 1];
      return [{ idx: last.idx, gen: last.gen + 1 }, ...dk.slice(0, -1)];
    });
  };

  return (
    <div className={cn("mx-auto w-full max-w-md", className)}>
      <div className="relative h-80" role="region" aria-roledescription="carousel" aria-label="Testimonials">
        <AnimatePresence initial={false} custom={dir}>
          {deck
            .slice(0, 4)
            .map((c, depth) => (
              <Card key={`${c.idx}-${c.gen}`} t={items[c.idx]} depth={depth} onSwipe={(d) => next(d)} />
            ))
            .reverse()}
        </AnimatePresence>
      </div>
      <div className="mt-10 flex items-center justify-between">
        <div className="flex gap-1.5" aria-hidden="true">
          {items.map((_, i) => (
            <motion.span
              key={i}
              className="h-1.5 rounded-full bg-foreground"
              animate={{ width: deck[0].idx === i ? 20 : 6, opacity: deck[0].idx === i ? 1 : 0.25 }}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous testimonial"
            className="grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-accent"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => next(1)}
            aria-label="Next testimonial"
            className="grid size-10 place-items-center rounded-full bg-foreground text-background transition-opacity hover:opacity-90"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default TestimonialCardStack;
