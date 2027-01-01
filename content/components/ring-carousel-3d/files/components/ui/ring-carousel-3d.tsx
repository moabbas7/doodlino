"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { animate, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RingSlide {
  src: string;
  alt: string;
  caption?: string;
}

export interface RingCarousel3DProps {
  slides: RingSlide[];
  /** Card width in pixels; the ring's size follows from it. */
  cardWidth?: number;
  /** Degrees per second while idle; 0 turns auto spin off. */
  spin?: number;
  className?: string;
}

/**
 * Pictures arranged on a turning 3D ring. Drag sideways to spin it, use the arrows or
 * the arrow keys to step one card, and click a card to bring it to the front.
 */
export default function RingCarousel3D({ slides, cardWidth = 200, spin = 8, className }: RingCarousel3DProps) {
  const reduce = useReducedMotion();
  const n = Math.max(slides.length, 3);
  const step = 360 / n;
  const radius = Math.round(cardWidth / 2 / Math.tan(Math.PI / n)) + 24;
  const rotation = useMotionValue(0);
  const transform = useTransform(rotation, (r) => `translateZ(${-radius}px) rotateY(${r}deg)`);
  const [held, setHeld] = useState(false);
  const [front, setFront] = useState(0);
  const dragging = useRef(false);

  useAnimationFrame((_, delta) => {
    if (reduce || held || !spin) return;
    rotation.set(rotation.get() - (spin * delta) / 1000);
    setFrontFrom(rotation.get());
  });

  function setFrontFrom(r: number) {
    const i = ((Math.round(-r / step) % n) + n) % n;
    setFront((f) => (f === i ? f : i));
  }

  const goTo = (target: number) => {
    animate(rotation, target, { type: "spring", stiffness: 120, damping: 20, onUpdate: setFrontFrom });
  };
  const by = (d: number) => goTo(Math.round(rotation.get() / step) * step - d * step);

  const bringFront = (i: number) => {
    const r = rotation.get();
    const current = -r / step;
    // Shortest way round to card i.
    let diff = ((i - current) % n + n) % n;
    if (diff > n / 2) diff -= n;
    goTo(r - diff * step);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); by(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); by(-1); }
  };

  return (
    <div className={cn("relative w-full select-none", className)}>
      <motion.div
        role="region"
        aria-roledescription="carousel"
        aria-label="Picture ring"
        tabIndex={0}
        onKeyDown={onKey}
        onHoverStart={() => setHeld(true)}
        onHoverEnd={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
        onPanStart={() => { dragging.current = true; setHeld(true); }}
        onPan={(_, info) => { rotation.set(rotation.get() + info.delta.x * 0.35); setFrontFrom(rotation.get()); }}
        onPanEnd={(_, info) => {
          setHeld(false);
          const r = rotation.get() + info.velocity.x * 0.08;
          goTo(Math.round(r / step) * step);
          window.setTimeout(() => (dragging.current = false), 50);
        }}
        className="relative mx-auto flex h-[340px] cursor-grab touch-pan-y items-center justify-center overflow-hidden rounded-3xl outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-ring"
        style={{ perspective: 1100 }}
      >
        <motion.div className="relative" style={{ width: cardWidth, height: cardWidth * 1.3, transformStyle: "preserve-3d", transform }}>
          {slides.map((s, i) => (
            <button
              key={s.src + i}
              type="button"
              tabIndex={-1}
              aria-label={`Show ${s.alt}`}
              onClick={() => !dragging.current && bringFront(i)}
              className={cn("absolute inset-0 overflow-hidden rounded-2xl bg-muted shadow-xl ring-1 ring-black/10 transition-[filter] duration-500 [backface-visibility:hidden]", i !== front && "brightness-[0.82]")}
              style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt="" draggable={false} className="size-full object-cover" />
              {s.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-left text-sm font-medium text-white">{s.caption}</span>}
            </button>
          ))}
        </motion.div>
      </motion.div>

      <div className="mt-4 flex items-center justify-center gap-3">
        <button type="button" onClick={() => by(-1)} aria-label="Previous picture" className="grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <p className="min-w-40 text-center text-sm text-muted-foreground" aria-live="polite">
          {slides[front]?.caption ?? slides[front]?.alt} <span className="tabular-nums opacity-60">{front + 1}/{slides.length}</span>
        </p>
        <button type="button" onClick={() => by(1)} aria-label="Next picture" className="grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
