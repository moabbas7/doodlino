"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MapPlace {
  name: string;
  note: string;
  /** Position on the whole map in percent. */
  x: number;
  y: number;
}
export interface FoldingPaperMapProps {
  /** The drawing, twice as wide as high. It may use the colours of `looks` as CSS variables. */
  map: ReactNode;
  places: MapPlace[];
  cover: { title: string; text: string };
  /** Colour sets to switch between, as CSS variables. */
  looks: { name: string; colors: Record<`--${string}`, string> }[];
  defaultOpen?: boolean;
  className?: string;
}

/** One quarter of the sheet: its piece of the map, the shade it has while turning, and its pins. */
function Quarter({ at, map, places, chosen, onChoose, dim, flat }: { at: number; map: ReactNode; places: MapPlace[]; chosen: string | null; onChoose: (name: string) => void; dim: MotionValue<number>; flat: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[var(--land)] [backface-visibility:hidden]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-[400%] [&>svg]:size-full" style={{ left: `${-at * 100}%` }}>
        {map}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/0.13),transparent_9%,transparent_50%,transparent_91%,rgb(0_0_0/0.08)),linear-gradient(0deg,transparent_49.6%,rgb(0_0_0/0.09)_50%,rgb(255_255_255/0.16)_50.4%,transparent_52%)]" />
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: dim }} />
      {places
        .filter((p) => Math.min(3, Math.floor(p.x / 25)) === at)
        .map((p) => {
          const on = chosen === p.name;
          // Placed with margins: a transform of its own would put the pin behind the sheet for the pointer.
          return (
            <button key={p.name} type="button" tabIndex={flat ? 0 : -1} aria-label={p.name} aria-pressed={on} onClick={() => onChoose(p.name)} style={{ left: `${(p.x - at * 25) * 4}%`, top: `${p.y}%` }} className="group absolute -ml-[18px] -mt-8 grid size-9 place-items-center outline-none sm:-ml-[22px] sm:-mt-[39px] sm:size-11">
              <motion.span animate={{ scale: on ? 1.28 : 1, y: on ? -3 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="origin-bottom drop-shadow-[0_3px_3px_rgb(0_0_0/0.35)]">
                <MapPin className="size-7 fill-[var(--pin)] stroke-white [&>circle]:fill-white group-focus-visible:stroke-[#111] sm:size-8" strokeWidth={1.6} />
              </motion.span>
            </button>
          );
        })}
    </div>
  );
}

const paper = "absolute inset-0 rotate-y-180 bg-[#efece4] [backface-visibility:hidden]";

/**
 * A paper map that is really folded: the cover swings open, the other quarters unfold after it, and
 * the pins sit on the paper. Press the cover to open it and "Fold it up" to put it away.
 */
export default function FoldingPaperMap({ map, places, cover, looks, defaultOpen = false, className }: FoldingPaperMapProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [flat, setFlat] = useState(defaultOpen);
  const [look, setLook] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const t = useSpring(defaultOpen ? 1 : 0, { stiffness: 46, damping: 15 });
  // Every fold has its own part of the way, so the sheet opens hinge after hinge.
  const left = useTransform(t, [0, 0.55], [180, 0], { clamp: true });
  const right = useTransform(t, [0.25, 0.8], [-180, 0], { clamp: true });
  const last = useTransform(t, [0.45, 1], [180, 0], { clamp: true });
  const middle = useTransform(t, [0, 1], ["0%", "-50%"]);
  const lean = useTransform(t, [0, 0.5, 1], [0, 16, 0]);
  const shade = (r: number) => 0.42 * Math.sin((Math.min(180, Math.abs(r)) * Math.PI) / 180);
  const dimLeft = useTransform(left, shade);
  const dimRight = useTransform(right, shade);
  const dimLast = useTransform(last, shade);
  const dimNone = useTransform(t, [0, 1], [0, 0]);
  useMotionValueEvent(t, "change", (v) => setFlat(v > 0.97));

  const fold = (to: boolean) => {
    setOpen(to);
    if (!to) setChosen(null);
    if (reduce) t.jump(to ? 1 : 0);
    else t.set(to ? 1 : 0);
  };
  const place = places.find((p) => p.name === chosen);
  const quarter = { map, places, chosen, onChoose: (name: string) => setChosen(chosen === name ? null : name), flat };

  return (
    <div className={cn("w-full max-w-4xl [container-type:inline-size]", className)} style={looks[look]?.colors as CSSProperties}>
      <div className="mx-auto h-[calc(var(--q)*2)] w-[var(--q)] [--q:min(24.5cqw,220px)] [perspective:1600px]">
        <motion.div style={{ x: middle, rotateX: lean }} className="relative size-full [transform-style:preserve-3d]">
          <div className="absolute inset-0 shadow-xl shadow-black/20 [transform-style:preserve-3d]">
            <Quarter at={1} dim={dimNone} {...quarter} />
          </div>
          <motion.div style={{ rotateY: right, z: 1 }} className="absolute inset-0 left-full right-[-100%] origin-left shadow-xl shadow-black/20 [transform-style:preserve-3d]">
            <Quarter at={2} dim={dimRight} {...quarter} />
            <div className={paper} />
            <motion.div style={{ rotateY: last, z: 1 }} className="absolute inset-0 left-full right-[-100%] origin-left shadow-xl shadow-black/20 [transform-style:preserve-3d]">
              <Quarter at={3} dim={dimLast} {...quarter} />
              <div className={paper} />
            </motion.div>
          </motion.div>
          <motion.div style={{ rotateY: left, z: 3 }} className="absolute inset-0 left-[-100%] right-full origin-right shadow-xl shadow-black/20 [transform-style:preserve-3d]">
            <Quarter at={0} dim={dimLeft} {...quarter} />
            <button type="button" aria-expanded={open} tabIndex={open ? -1 : 0} onClick={() => fold(true)} className="absolute inset-0 flex rotate-y-180 flex-col justify-between bg-[var(--pin)] p-3 text-left text-white outline-none [backface-visibility:hidden] focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white/70 sm:p-6">
              <span className="text-balance text-base font-bold leading-[0.95] tracking-tight sm:text-[32px]">{cover.title}</span>
              <svg viewBox="0 0 100 70" aria-hidden="true" className="w-full opacity-90">
                <path d="M4 20 28 8 52 20 76 8 96 18V60L76 50 52 62 28 50 4 62ZM28 8v42M52 20v42M76 8v42" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
              </svg>
              <span className="text-[11px] font-medium leading-tight sm:text-sm">{cover.text}</span>
            </button>
          </motion.div>
        </motion.div>
      </div>
      <motion.div initial={false} animate={{ opacity: open ? 1 : 0 }} inert={!open} className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div id={`${id}-note`} role="status" className="min-h-14 max-w-sm flex-1 basis-56">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={place?.name ?? "none"} initial={{ opacity: 0, y: reduce ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
              <p className="font-semibold">{place ? place.name : "Press a pin"}</p>
              <p className="text-sm text-muted-foreground">{place ? place.note : `${places.length} places worth the walk.`}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Look of the map" className="flex rounded-full bg-muted p-1">
            {looks.map((l, i) => (
              <button key={l.name} type="button" aria-pressed={i === look} onClick={() => setLook(i)} className={cn("h-9 rounded-full px-3.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", i === look ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                {l.name}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => fold(false)} className="h-11 rounded-full border bg-background px-4 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            Fold it up
          </button>
        </div>
      </motion.div>
    </div>
  );
}
