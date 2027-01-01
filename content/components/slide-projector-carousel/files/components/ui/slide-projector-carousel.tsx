"use client";

import { useEffect, useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProjectorSlide {
  image: string;
  alt: string;
  /** Written on the cardboard frame of the slide. */
  title: string;
  note?: string;
}
export interface SlideProjectorCarouselProps {
  slides: ProjectorSlide[];
  /** Name of the show for screen readers. */
  label: string;
  /** Seconds per slide; 0 waits for the button. */
  autoplay?: number;
  className?: string;
}

const DUST = Array.from({ length: 16 }, (_, i) => ({ x: 30 + ((i * 37) % 40), y: 12 + ((i * 53) % 76), s: 1.5 + (i % 3), d: 5 + (i % 5) }));

/**
 * A carousel from the living room of 1974. The next slide drops into the light a little out of
 * focus, the lamp flickers, the tray moves on by one. Arrow keys, swipes and the tray all work.
 */
export default function SlideProjectorCarousel({ slides, label, autoplay = 6, className }: SlideProjectorCarouselProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);
  const [way, setWay] = useState(1);
  const [play, setPlay] = useState(autoplay > 0);
  const [rest, setRest] = useState(false);
  const [from, setFrom] = useState<number | null>(null);
  const n = slides.length, now = slides[at];
  const running = play && !rest && !reduce && autoplay > 0;

  const go = (to: number, dir: number) => (setWay(dir), setAt((to + n) % n));
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => (setWay(1), setAt((at + 1) % n)), autoplay * 1000);
    return () => clearTimeout(timer);
  }, [running, at, n, autoplay]);

  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(at + 1, 1);
    else if (e.key === "ArrowLeft") go(at - 1, -1);
    else return;
    e.preventDefault();
  };
  const up = (e: PointerEvent) => {
    if (from !== null && Math.abs(e.clientX - from) > 45) go(at + (e.clientX < from ? 1 : -1), e.clientX < from ? 1 : -1);
    setFrom(null);
  };
  const button = "grid size-12 shrink-0 place-items-center rounded-full bg-white/10 text-white outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white";

  return (
    <section aria-roledescription="carousel" aria-label={label} onKeyDown={key} onPointerEnter={(e) => e.pointerType === "mouse" && setRest(true)} onPointerLeave={() => setRest(false)} onFocus={() => setRest(true)} onBlur={() => setRest(false)} className={cn("relative isolate flex w-full flex-col items-center overflow-hidden bg-[#15110f] px-4 pb-6 pt-8 text-white sm:px-8", className)}>
      {/* The light that spills from the screen into the room. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_36%,rgb(255_226_178/0.17),transparent)]" />
      {!reduce && DUST.map((d) => <motion.span key={d.x + d.y * 100} aria-hidden="true" animate={{ y: [0, -26, 0], x: [0, 9, 0], opacity: [0, 0.6, 0] }} transition={{ duration: d.d, repeat: Infinity, delay: d.d / 3, ease: "easeInOut" }} className="pointer-events-none absolute z-10 rounded-full bg-[#ffe9c4]" style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s }} />)}

      <div onPointerDown={(e) => setFrom(e.clientX)} onPointerUp={up} onPointerCancel={() => setFrom(null)} className="relative aspect-[3/2] w-full max-w-[min(780px,86svh)] cursor-grab touch-pan-y select-none overflow-hidden rounded-[10px] bg-[#241d19] shadow-[0_0_90px_rgb(255_220_160/0.16)] active:cursor-grabbing">
        <AnimatePresence initial={false}>
          <motion.figure
            key={at}
            aria-roledescription="slide"
            aria-label={`${at + 1} of ${n}`}
            initial={reduce ? { opacity: 0 } : { y: way > 0 ? "-103%" : "103%", filter: "blur(9px) brightness(1.5)" }}
            animate={reduce ? { opacity: 1 } : { y: "0%", filter: ["blur(9px) brightness(1.5)", "blur(7px) brightness(1.25)", "blur(0px) brightness(1)"] }}
            exit={reduce ? { opacity: 0 } : { y: way > 0 ? "103%" : "-103%", filter: "blur(4px) brightness(0.7)" }}
            transition={{ y: { duration: 0.3, ease: [0.5, 0, 0.3, 1] }, filter: { duration: 1, times: [0, 0.4, 1] }, opacity: { duration: 0.2 } }}
            className="absolute inset-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={now.image} alt={now.alt} draggable={false} className="size-full object-cover [filter:sepia(0.22)_saturate(1.15)_contrast(1.04)]" />
          </motion.figure>
        </AnimatePresence>
        {!reduce && <motion.div aria-hidden="true" key={`f${at}`} initial={{ opacity: 0.5 }} animate={{ opacity: [0.5, 0, 0.22, 0, 0.1, 0] }} transition={{ duration: 0.75 }} className="pointer-events-none absolute inset-0 bg-[#fff1d2]" />}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_90px_rgb(20_10_0/0.55)]" />
        {slides.map((s, i) => (i === (at + 1) % n ? <link key={s.image} rel="preload" as="image" href={s.image} /> : null))}
      </div>

      <div aria-live={running ? "off" : "polite"} className="mt-5 min-h-14 text-center">
        <p className="text-lg font-semibold">{now.title}</p>
        {now.note && <p className="text-sm text-white/65">{now.note}</p>}
      </div>

      <div className="mt-3 flex w-full max-w-2xl items-center justify-center gap-3">
        <button type="button" aria-label="Slide before" onClick={() => go(at - 1, -1)} className={button}>
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
        {/* The tray: one cardboard frame for every slide, and the one in the light stands up. */}
        <ul className="relative flex h-16 min-w-0 flex-1 items-end justify-center gap-1 rounded-xl bg-black/40 px-3 pb-2 shadow-[inset_0_2px_8px_rgb(0_0_0/0.7)] sm:gap-1.5">
          {slides.map((s, i) => (
            <li key={s.title} className="min-w-0 max-w-12 flex-1">
              <motion.button
                type="button"
                id={`${id}-${i}`}
                aria-label={s.title}
                aria-current={i === at}
                onClick={() => i !== at && go(i, i > at ? 1 : -1)}
                initial={false}
                animate={{ y: i === at ? -13 : 0, backgroundColor: i === at ? "#fff3da" : "#b9aa92" }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="grid h-10 w-full place-items-center rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="block h-4 w-[58%] rounded-[2px] bg-cover bg-center" style={{ backgroundImage: `url(${s.image})` }} />
              </motion.button>
            </li>
          ))}
        </ul>
        <button type="button" aria-label="Next slide" onClick={() => go(at + 1, 1)} className={button}>
          <ChevronRight className="size-6" aria-hidden="true" />
        </button>
        {autoplay > 0 && (
          <button type="button" aria-label={play ? "Stop the show" : "Run the show"} onClick={() => setPlay(!play)} className={cn(button, "max-sm:hidden")}>
            {play ? <Pause className="size-5 fill-current" aria-hidden="true" /> : <Play className="size-5 fill-current" aria-hidden="true" />}
          </button>
        )}
      </div>
    </section>
  );
}
