"use client";

import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface LoopSlide {
  id: string;
  image: string;
  title: string;
  subtitle?: string;
  tag?: string;
  meta?: string;
}

export interface LoopingCardSliderProps {
  slides?: LoopSlide[];
  /** Section heading shown above the slider. */
  title?: string;
  description?: string;
  autoplay?: boolean;
  /** Milliseconds between automatic moves. */
  interval?: number;
  /** Fired with the real slide index when the user moves the slider. */
  onChange?: (index: number) => void;
  className?: string;
}

const DEFAULT_SLIDES: LoopSlide[] = [
  { id: "lofoten", image: "https://picsum.photos/seed/lofoten/900/640", title: "Lofoten Islands", subtitle: "Fishing villages under granite peaks", tag: "Norway", meta: "6 nights from $1,480" },
  { id: "kyoto", image: "https://picsum.photos/seed/kyotoalley/900/640", title: "Kyoto in Autumn", subtitle: "Temples, tea houses and red maples", tag: "Japan", meta: "8 nights from $2,190" },
  { id: "atacama", image: "https://picsum.photos/seed/atacama/900/640", title: "Atacama Nights", subtitle: "The clearest night sky on earth", tag: "Chile", meta: "5 nights from $1,260" },
  { id: "dolomites", image: "https://picsum.photos/seed/dolomites/900/640", title: "Dolomites Hut to Hut", subtitle: "Seven days of high trails", tag: "Italy", meta: "7 nights from $1,640" },
  { id: "zanzibar", image: "https://picsum.photos/seed/zanzibar/900/640", title: "Zanzibar Coast", subtitle: "Spice markets and quiet reefs", tag: "Tanzania", meta: "6 nights from $1,390" },
];

const mod = (n: number, m: number) => ((n % m) + m) % m;
const WINDOW = [-2, -1, 0, 1, 2];

/** An endless card carousel: slides loop forever in both directions with arrows, dots, swipe, keys and autoplay. */
export default function LoopingCardSlider({
  slides = DEFAULT_SLIDES,
  title = "Trips people are booking this month",
  description = "Small-group journeys with local guides. Swipe, use the arrows or let it play.",
  autoplay = true,
  interval = 4500,
  onChange,
  className,
}: LoopingCardSliderProps) {
  const reduce = useReducedMotion();
  const [pos, setPos] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [playing, setPlaying] = useState(autoplay);
  const regionId = useId();
  const n = slides.length;
  const active = n ? mod(pos, n) : 0;
  const running = playing && !hovered && !focused && !reduce && n > 1;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setPos((p) => p + 1), interval);
    return () => clearInterval(t);
  }, [running, interval]);

  const go = (delta: number) => {
    if (n < 2) return;
    const next = pos + delta;
    setPos(next);
    onChange?.(mod(next, n));
  };

  const goTo = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    go(d);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(n - 1);
    }
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -500) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 500) go(-1);
  };

  if (!n) return null;

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 32, mass: 0.9 };

  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-12", className)} aria-labelledby={`${regionId}-title`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <h2 id={`${regionId}-title`} className="text-[clamp(1.6rem,3.2vw,2.25rem)] leading-tight font-semibold tracking-tight text-balance">
            {title}
          </h2>
          {description && <p className="mt-2 text-pretty text-muted-foreground">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause autoplay" : "Start autoplay"}
            className="grid size-10 place-items-center rounded-full border bg-background text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous slide"
            aria-controls={regionId}
            className="grid size-10 place-items-center rounded-full border bg-background text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next slide"
            aria-controls={regionId}
            className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <div
        id={regionId}
        role="region"
        aria-roledescription="carousel"
        aria-label={title}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
        }}
        className="relative mt-8 h-[400px] overflow-hidden rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:h-[440px]"
      >
        <motion.div
          drag={n > 1 ? "x" : false}
          dragSnapToOrigin
          dragElastic={0.25}
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={onDragEnd}
          className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
        >
          <AnimatePresence initial={false}>
            {WINDOW.map((offset) => {
              const k = pos + offset;
              const slide = slides[mod(k, n)];
              const isActive = offset === 0;
              return (
                <motion.article
                  key={k}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${mod(k, n) + 1} of ${n}: ${slide.title}`}
                  aria-hidden={!isActive}
                  initial={{ x: `${offset * 104}%`, opacity: 0, scale: 0.86 }}
                  animate={{
                    x: `${offset * 104}%`,
                    opacity: Math.abs(offset) > 1 ? 0 : isActive ? 1 : 0.5,
                    scale: isActive ? 1 : 0.88,
                  }}
                  exit={{ opacity: 0, scale: 0.86 }}
                  transition={spring}
                  className="absolute inset-y-0 right-0 left-0 mx-auto w-[82%] select-none sm:w-[60%] lg:w-[48%]"
                >
                  <div className="relative h-full overflow-hidden rounded-[24px] border bg-muted shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)]">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      width={900}
                      height={640}
                      draggable={false}
                      loading={Math.abs(offset) > 1 ? "lazy" : "eager"}
                      className="absolute inset-0 size-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden />
                    {slide.tag && (
                      <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-neutral-900 backdrop-blur">
                        {slide.tag}
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
                      <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{slide.title}</h3>
                      {slide.subtitle && <p className="mt-1 text-sm text-white/80 sm:text-[15px]">{slide.subtitle}</p>}
                      {slide.meta && (
                        <p className="mt-4 inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
                          {slide.meta}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <div role="group" aria-label="Choose slide" className="flex items-center gap-1.5">
          {slides.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to slide ${i + 1}: ${s.title}`}
                aria-current={on ? "true" : undefined}
                onClick={() => goTo(i)}
                className="group grid h-6 place-items-center rounded-full px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={cn(
                    "relative block h-1.5 overflow-hidden rounded-full transition-all duration-300",
                    on ? "w-8 bg-foreground/15" : "w-1.5 bg-foreground/25 group-hover:bg-foreground/50",
                  )}
                >
                  {on && (
                    <motion.span
                      key={`${pos}-${running}`}
                      className="absolute inset-y-0 left-0 block rounded-full bg-foreground"
                      initial={{ width: running ? "0%" : "100%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: running ? interval / 1000 : 0, ease: "linear" }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <p className="min-w-12 text-sm text-muted-foreground tabular-nums" aria-live={running ? "off" : "polite"}>
          {active + 1} / {n}
        </p>
      </div>
    </section>
  );
}
