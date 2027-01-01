"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Flame, Mountain, Tent, TreePine, Waves, type LucideIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface CampsiteOption {
  id: string;
  title: string;
  description: string;
  image: string;
  icon: LucideIcon;
  /** Small detail line, e.g. price or capacity. */
  meta?: string;
}

export interface CampsiteAccordionSelectorProps {
  title?: string;
  subtitle?: string;
  options?: CampsiteOption[];
  defaultIndex?: number;
  onChange?: (option: CampsiteOption, index: number) => void;
  className?: string;
}

const img = (id: string) => `https://images.unsplash.com/${id}?w=1200&q=80&auto=format&fit=crop`;

const DEFAULT_OPTIONS: CampsiteOption[] = [
  {
    id: "lakeside",
    title: "Luxury Lakeside Tents",
    description: "Canvas bell tents on timber decks a few steps from the water, with queen beds, wood stoves and private paddleboards.",
    image: img("photo-1504280390367-361c6d9f38f4"),
    icon: Waves,
    meta: "From $185 / night · sleeps 2",
  },
  {
    id: "forest",
    title: "Forest Treehouse Cabins",
    description: "Cedar cabins raised among old-growth pines, with skylights over the bed and a hammock net for watching the canopy.",
    image: img("photo-1510312305653-8ed496efae75"),
    icon: TreePine,
    meta: "From $240 / night · sleeps 4",
  },
  {
    id: "alpine",
    title: "Alpine Ridge Domes",
    description: "Insulated geodesic domes at 2,100 m with panoramic windows, heated floors and the clearest night skies in the valley.",
    image: img("photo-1487730116645-74489c95b41b"),
    icon: Mountain,
    meta: "From $310 / night · sleeps 2",
  },
  {
    id: "desert",
    title: "Desert Starlight Camp",
    description: "Low-slung safari tents around a shared fire pit, guided night walks and a telescope deck far from any city light.",
    image: img("photo-1478131143081-80f7f84ca84d"),
    icon: Flame,
    meta: "From $165 / night · sleeps 3",
  },
  {
    id: "classic",
    title: "Classic Riverside Pitches",
    description: "Spacious grass pitches by a slow river, with hot showers, a camp store and firewood delivered to your site at dusk.",
    image: img("photo-1537905569824-f89f14cceb68"),
    icon: Tent,
    meta: "From $48 / night · up to 6",
  },
];

/** A row of photo panels where the chosen campsite expands to reveal its story, with arrow-key navigation and a vertical layout on phones. */
export default function CampsiteAccordionSelector({
  title = "Escape in style",
  subtitle = "Five ways to sleep under the stars, from riverside pitches to heated alpine domes.",
  options = DEFAULT_OPTIONS,
  defaultIndex = 0,
  onChange,
  className,
}: CampsiteAccordionSelectorProps) {
  const [active, setActive] = useState(Math.min(Math.max(defaultIndex, 0), options.length - 1));
  const reduce = useReducedMotion();
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number, focus = false) => {
    setActive(i);
    onChange?.(options[i], i);
    if (focus) refs.current[i]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = options.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      select(next, true);
    }
  };

  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-12 sm:px-6", className)} aria-labelledby={`${base}-title`}>
      <div className="mb-8 max-w-2xl">
        <h2 id={`${base}-title`} className="text-[clamp(1.8rem,3.6vw,2.6rem)] leading-tight font-semibold tracking-tight text-balance">
          {title}
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground">{subtitle}</p>
      </div>

      <div role="radiogroup" aria-label="Campsite options" className="flex h-[620px] flex-col gap-2 sm:gap-3 md:h-[460px] md:flex-row">
        {options.map((o, i) => {
          const isActive = i === active;
          const Icon = o.icon;
          return (
            <motion.button
              key={o.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-label={o.title}
              tabIndex={isActive ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(e) => onKey(e, i)}
              initial={false}
              animate={{ flexGrow: isActive ? 7 : 1 }}
              transition={reduce ? { duration: 0 } : { duration: 0.6, ease }}
              className={cn(
                "group relative min-h-14 min-w-0 basis-0 overflow-hidden rounded-3xl border bg-muted text-left shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:min-w-16",
                isActive ? "shadow-xl" : "hover:shadow-md",
              )}
            >
              <img
                src={o.image}
                alt=""
                width={1200}
                height={800}
                className={cn(
                  "absolute inset-0 size-full object-cover transition-transform duration-700 motion-reduce:transition-none",
                  isActive ? "scale-100" : "scale-110 group-hover:scale-105",
                )}
              />
              <span
                className={cn(
                  "absolute inset-0 transition-colors duration-500",
                  isActive ? "bg-gradient-to-t from-black/80 via-black/20 to-transparent" : "bg-black/45 group-hover:bg-black/35",
                )}
                aria-hidden
              />

              <span className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-3 sm:p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-white/25 bg-white/15 text-white backdrop-blur-md">
                  <Icon className="size-5" aria-hidden />
                </span>
                <AnimatePresence mode="wait">
                  {isActive && (
                    <motion.span
                      key={o.id}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.2, ease }}
                      className="block min-w-0 text-white"
                    >
                      <span className="block truncate text-lg font-semibold sm:text-2xl">{o.title}</span>
                      <span className="mt-1 hidden max-w-lg text-sm leading-relaxed text-white/80 sm:line-clamp-2 sm:block">{o.description}</span>
                      {o.meta && (
                        <span className="mt-2 inline-flex rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">{o.meta}</span>
                      )}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <span className="font-medium text-foreground">{options[active]?.title}</span> selected
        </p>
        <div className="flex gap-1.5" aria-hidden>
          {options.map((o, i) => (
            <span key={o.id} className={cn("h-1.5 rounded-full transition-all duration-300", i === active ? "w-6 bg-foreground" : "w-1.5 bg-muted-foreground/40")} />
          ))}
        </div>
      </div>
    </section>
  );
}
