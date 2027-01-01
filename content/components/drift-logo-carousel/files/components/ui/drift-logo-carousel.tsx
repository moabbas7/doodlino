"use client";

import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import {
  Aperture,
  Atom,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Cloudy,
  Feather,
  Flame,
  Gem,
  Hexagon,
  Leaf,
  Mountain,
  Orbit,
  Pause,
  Play,
  Rocket,
  Shell,
  Sparkle,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useId, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface CarouselLogo {
  name: string;
  icon: LucideIcon;
}

export interface DriftLogoCarouselProps {
  title?: string;
  subtitle?: string;
  logos?: CarouselLogo[];
  /** Logos per slide. */
  perSlide?: number;
  autoplay?: boolean;
  /** Time per slide in ms. */
  interval?: number;
  className?: string;
}

const DEFAULT_LOGOS: CarouselLogo[] = [
  { name: "Northwind", icon: Mountain },
  { name: "Lumora", icon: Sparkle },
  { name: "Quantix", icon: Atom },
  { name: "Halcyon", icon: Waves },
  { name: "Emberly", icon: Flame },
  { name: "Orbitly", icon: Orbit },
  { name: "Verdant", icon: Leaf },
  { name: "Crateful", icon: Boxes },
  { name: "Nimbus", icon: Cloudy },
  { name: "Facet", icon: Gem },
  { name: "Hexwell", icon: Hexagon },
  { name: "Plume", icon: Feather },
  { name: "Voltline", icon: Zap },
  { name: "Apertura", icon: Aperture },
  { name: "Liftoff", icon: Rocket },
  { name: "Nautilo", icon: Shell },
];

function chunk<T>(list: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

export default function DriftLogoCarousel({
  title = "Trusted by product teams shipping every week",
  subtitle = "Over 4,200 companies run their releases with us.",
  logos = DEFAULT_LOGOS,
  perSlide = 6,
  autoplay = true,
  interval = 3600,
  className,
}: DriftLogoCarouselProps) {
  const slides = chunk(logos, Math.max(1, perSlide));
  const count = slides.length;
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [hovered, setHovered] = useState(false);
  const [playing, setPlaying] = useState(autoplay);
  const reduce = useReducedMotion();
  const regionId = useId();

  const go = useCallback(
    (step: number) => setState(([i]) => [(i + step + count) % count, step >= 0 ? 1 : -1]),
    [count],
  );
  const goTo = (target: number) => setState(([i]) => [target, target >= i ? 1 : -1]);

  useEffect(() => {
    if (!playing || hovered || count < 2) return;
    const t = window.setInterval(() => go(1), interval);
    return () => window.clearInterval(t);
  }, [playing, hovered, count, interval, go]);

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
      goTo(count - 1);
    }
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 50 || info.velocity.x > 400) go(-1);
  };

  const current = slides[index] ?? [];
  const shift = reduce ? 0 : 48;
  const arrow =
    "grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background text-foreground shadow-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40";

  return (
    <section className={cn("mx-auto w-full max-w-5xl px-4 py-14", className)} aria-labelledby={`${regionId}-title`}>
      <div className="text-center">
        <h2 id={`${regionId}-title`} className="text-[clamp(1.25rem,2.6vw,1.6rem)] font-semibold tracking-tight text-balance">
          {title}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      </div>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Customer logos"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="relative mt-10 rounded-3xl border border-border bg-card p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4"
      >
        <div className="relative overflow-hidden rounded-2xl">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.ul
              key={index}
              custom={dir}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              drag={count > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={onDragEnd}
              initial={{ opacity: 0, x: dir * shift }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -dir * shift }}
              transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="grid cursor-grab touch-pan-y grid-cols-2 gap-2 active:cursor-grabbing sm:grid-cols-3 lg:grid-cols-6"
            >
              {current.map((logo, i) => {
                const Icon = logo.icon;
                return (
                  <motion.li
                    key={logo.name}
                    initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.4, delay: reduce ? 0 : 0.05 + i * 0.05 }}
                    className="group flex h-20 items-center justify-center gap-2 rounded-xl bg-background/60 text-muted-foreground transition-colors select-none hover:text-foreground"
                  >
                    <Icon className="size-5 transition-transform group-hover:scale-110" aria-hidden />
                    <span className="text-base font-semibold tracking-tight">{logo.name}</span>
                  </motion.li>
                );
              })}
            </motion.ul>
          </AnimatePresence>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Previous logos" onClick={() => go(-1)} disabled={count < 2} className={arrow}>
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button type="button" aria-label="Next logos" onClick={() => go(1)} disabled={count < 2} className={arrow}>
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Choose slide">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                onClick={() => goTo(i)}
                className="grid h-6 place-items-center rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={cn(
                    "block h-2 rounded-full transition-all duration-300",
                    i === index ? "w-6 bg-foreground" : "w-2 bg-muted-foreground/40 hover:bg-muted-foreground",
                  )}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label={playing ? "Pause autoplay" : "Start autoplay"}
            aria-pressed={playing}
            onClick={() => setPlaying((p) => !p)}
            className={arrow}
          >
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
        </div>
      </div>
    </section>
  );
}
