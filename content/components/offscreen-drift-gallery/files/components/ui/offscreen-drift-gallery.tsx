"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface DriftGalleryImage {
  src: string;
  alt: string;
  title: string;
  /** Short line shown under the title, e.g. a place or a date. */
  caption?: string;
}

export interface OffscreenDriftGalleryProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  images?: DriftGalleryImage[];
  className?: string;
}

const DEFAULT_IMAGES: DriftGalleryImage[] = [
  { src: "https://picsum.photos/seed/harbor/900/1100", alt: "Fishing boats in a quiet harbor at dawn", title: "Harbor at Dawn", caption: "Lofoten, March" },
  { src: "https://picsum.photos/seed/dunes/900/1100", alt: "Wind shaped sand dunes under a pale sky", title: "Shifting Dunes", caption: "Erg Chebbi, May" },
  { src: "https://picsum.photos/seed/alpine/900/1100", alt: "Alpine lake below snowy peaks", title: "Alpine Stillness", caption: "Dolomites, July" },
  { src: "https://picsum.photos/seed/canopy/900/1100", alt: "Sunlight through a dense forest canopy", title: "Under the Canopy", caption: "Yakushima, June" },
  { src: "https://picsum.photos/seed/coastal/900/1100", alt: "Cliffs dropping into a turquoise sea", title: "Coastal Edge", caption: "Algarve, September" },
  { src: "https://picsum.photos/seed/terrace/900/1100", alt: "Terraced hills in soft evening light", title: "Evening Terraces", caption: "Bali, October" },
];

export default function OffscreenDriftGallery({
  eyebrow = "Field notes",
  title = "Places that slowed us down",
  description = "Twelve months, six landscapes and one camera. Swipe through the frames that made the final cut.",
  images = DEFAULT_IMAGES,
  className,
}: OffscreenDriftGalleryProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();

  const updateEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(updateEdges);
    el.addEventListener("scroll", updateEdges, { passive: true });
    const ro = new ResizeObserver(updateEdges);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", updateEdges);
      ro.disconnect();
    };
  }, [updateEdges]);

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
  };

  const close = useCallback(() => setOpen(null), []);
  const shift = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") shift(1);
      else if (e.key === "ArrowLeft") shift(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close, shift]);

  const active = open === null ? null : images[open];

  return (
    <section className={cn("w-full overflow-hidden bg-background py-16 text-foreground sm:py-24", className)} aria-label={title}>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          {[
            { dir: -1 as const, label: "Previous images", Icon: ArrowLeft, enabled: canPrev },
            { dir: 1 as const, label: "Next images", Icon: ArrowRight, enabled: canNext },
          ].map(({ dir, label, Icon, enabled }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              disabled={!enabled}
              onClick={() => scrollBy(dir)}
              className="grid size-11 place-items-center rounded-full border border-border bg-card text-card-foreground shadow-sm transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
      </div>

      <ul
        ref={trackRef}
        aria-label="Gallery images"
        className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
        style={{
          paddingInline: "max(1.25rem, calc((100% - 72rem) / 2 + 2rem))",
          scrollPaddingInline: "max(1.25rem, calc((100% - 72rem) / 2 + 2rem))",
        }}
      >
        {images.map((img, i) => (
          <li key={img.src + i} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[30%]">
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open ${img.title} in full view`}
              className="group block w-full text-left focus-visible:outline-none"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-muted shadow-sm ring-offset-2 ring-offset-background transition group-focus-visible:ring-2 group-focus-visible:ring-ring">
                <img
                  src={img.src}
                  alt={img.alt}
                  width={900}
                  height={1100}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                <span className="absolute top-3 right-3 grid size-9 translate-y-1 place-items-center rounded-full bg-white/90 text-neutral-900 opacity-0 shadow transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <ArrowUpRight className="size-4" />
                </span>
                <span className="absolute bottom-4 left-4 text-xs font-medium tracking-wide text-white/90 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {String(i + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-3 px-1">
                <h3 className="truncate text-sm font-medium">{img.title}</h3>
                {img.caption && <span className="shrink-0 text-xs text-muted-foreground">{img.caption}</span>}
              </div>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {active && open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={close}
          >
            <motion.figure
              key={open}
              className="relative flex max-h-full w-full max-w-3xl flex-col items-center"
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <img src={active.src} alt={active.alt} width={900} height={1100} className="max-h-[72vh] w-auto rounded-xl object-contain shadow-2xl" />
              <figcaption className="mt-4 text-center text-white">
                <p className="text-base font-medium">{active.title}</p>
                {active.caption && <p className="mt-1 text-sm text-white/60">{active.caption}</p>}
              </figcaption>
            </motion.figure>
            {[
              { label: "Close", Icon: X, onClick: close, pos: "top-4 right-4" },
              { label: "Previous image", Icon: ArrowLeft, onClick: () => shift(-1), pos: "left-3 top-1/2 -translate-y-1/2 sm:left-6" },
              { label: "Next image", Icon: ArrowRight, onClick: () => shift(1), pos: "right-3 top-1/2 -translate-y-1/2 sm:right-6" },
            ].map(({ label, Icon, onClick, pos }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                autoFocus={label === "Close"}
                onClick={(e) => {
                  e.stopPropagation();
                  onClick();
                }}
                className={cn(
                  "absolute grid size-11 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none",
                  pos,
                )}
              >
                <Icon className="size-5" />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
