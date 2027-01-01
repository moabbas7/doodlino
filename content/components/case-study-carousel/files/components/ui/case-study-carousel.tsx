"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface CaseStudy {
  src: string;
  alt: string;
  title: string;
  summary?: string;
  tag?: string;
  metric?: string;
  href?: string;
}

export interface CaseStudyCarouselProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: CaseStudy[];
  className?: string;
}

const DEFAULT_ITEMS: CaseStudy[] = [
  {
    src: "https://picsum.photos/seed/harbor/900/1200",
    alt: "Container port at dusk",
    title: "Cutting freight booking time from days to minutes",
    summary: "How Tideline rebuilt its quoting flow and moved 40,000 shippers onto self-serve booking in one quarter.",
    tag: "Logistics",
    metric: "-82% booking time",
  },
  {
    src: "https://picsum.photos/seed/clinic/900/1200",
    alt: "Bright modern clinic hallway",
    title: "A patient portal people actually finish",
    summary: "Meridian Health redesigned intake around plain language and saw completion jump across every age group.",
    tag: "Healthcare",
    metric: "+64% completion",
  },
  {
    src: "https://picsum.photos/seed/studio/900/1200",
    alt: "Design studio desk with sketches",
    title: "One design system for nine product teams",
    summary: "Fieldnote unified 1,200 screens into a single token-driven library and shipped dark mode in two weeks.",
    tag: "SaaS",
    metric: "9 teams aligned",
  },
  {
    src: "https://picsum.photos/seed/orchard/900/1200",
    alt: "Rows of fruit trees in morning light",
    title: "Traceable produce from orchard to shelf",
    summary: "Greenrow gave grocers a live view of every crate, cutting spoilage claims by more than half.",
    tag: "Retail",
    metric: "-57% spoilage",
  },
  {
    src: "https://picsum.photos/seed/turbine/900/1200",
    alt: "Wind turbines on a hill",
    title: "Forecasting wind output a day ahead",
    summary: "Northgust paired weather models with turbine telemetry to sell power with far tighter margins.",
    tag: "Energy",
    metric: "93% accuracy",
  },
];

/** A horizontal carousel of tall image cards with case study copy on top, arrow and keyboard navigation, and a detail lightbox. */
export default function CaseStudyCarousel({
  eyebrow = "Case studies",
  title = "Work that moved the numbers",
  description = "A few of the teams we have helped ship faster, sell more and sleep better.",
  items = DEFAULT_ITEMS,
  className,
}: CaseStudyCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(update);
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
  };

  // Lightbox: Escape closes, arrows move, focus returns to the card.
  useEffect(() => {
    if (open === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % items.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + items.length) % items.length));
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, items.length]);

  const close = () => {
    setOpen(null);
    requestAnimationFrame(() => lastTrigger.current?.focus());
  };

  const active = open === null ? null : items[open];

  return (
    <section className={cn("w-full py-14 sm:py-20", className)} aria-roledescription="carousel" aria-label={title}>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-medium tracking-wide text-primary uppercase">{eyebrow}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h2>
          <p className="mt-3 text-base text-muted-foreground">{description}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => scrollByCard(dir)}
              disabled={dir === -1 ? !canPrev : !canNext}
              aria-label={dir === -1 ? "Previous case study" : "Next case study"}
              className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
            >
              {dir === -1 ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
            </button>
          ))}
        </div>
      </div>

      <ul
        ref={trackRef}
        tabIndex={0}
        aria-label="Case studies, use arrow keys to scroll"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            scrollByCard(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            scrollByCard(-1);
          }
        }}
        className="mx-auto mt-10 flex max-w-6xl snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-4 [scrollbar-width:none] focus-visible:outline-none sm:scroll-px-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, i) => (
          <li
            key={item.title}
            className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${items.length}`}
          >
            <button
              type="button"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setOpen(i);
              }}
              className="group relative block aspect-[3/4] w-full overflow-hidden rounded-2xl bg-muted text-left shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              aria-label={`Open case study: ${item.title}`}
            >
              <img
                src={item.src}
                alt={item.alt}
                width={900}
                height={1200}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" aria-hidden />
              <span className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
                {item.tag && (
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                    {item.tag}
                  </span>
                )}
                <span className="ml-auto inline-flex size-9 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <ArrowUpRight className="size-4" />
                </span>
              </span>
              <span className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 text-white sm:p-6">
                {item.metric && <span className="text-sm font-semibold text-white/80">{item.metric}</span>}
                <span className="text-xl leading-snug font-semibold text-balance">{item.title}</span>
                {item.summary && (
                  <span className="line-clamp-2 text-sm text-white/75 sm:line-clamp-3">{item.summary}</span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {active && open !== null && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={close}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-study-dialog-title"
              className="relative grid max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl md:grid-cols-2"
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={active.src}
                alt={active.alt}
                width={900}
                height={1200}
                className="h-56 w-full object-cover md:h-full"
              />
              <div className="flex flex-col gap-4 overflow-y-auto p-6 sm:p-8">
                {active.tag && <span className="text-xs font-medium tracking-wide text-primary uppercase">{active.tag}</span>}
                <h3 id="case-study-dialog-title" className="text-2xl font-semibold tracking-tight">
                  {active.title}
                </h3>
                {active.metric && (
                  <p className="w-fit rounded-lg bg-muted px-3 py-1.5 text-sm font-semibold">{active.metric}</p>
                )}
                {active.summary && <p className="text-muted-foreground">{active.summary}</p>}
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {open + 1} / {items.length}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Previous case study"
                      onClick={() => setOpen((open - 1 + items.length) % items.length)}
                      className="inline-flex size-10 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <ArrowLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next case study"
                      onClick={() => setOpen((open + 1) % items.length)}
                      className="inline-flex size-10 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <ArrowRight className="size-4" />
                    </button>
                    {active.href && (
                      <a
                        href={active.href}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        Read story <ArrowUpRight className="size-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <X className="size-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
