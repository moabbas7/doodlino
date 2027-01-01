"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Clock, MapPin, Navigation, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MapPlace {
  name: string;
  address: string;
  hours?: string;
  /** Position of the pin on the drawn map, 0–100 on each axis. */
  pin?: { x: number; y: number };
  directionsHref?: string;
}

export interface ExpandMapCardProps {
  place: MapPlace;
  className?: string;
}

/** A hand-drawn street map in SVG: streets, blocks, a park and a river. No map service or key needed. */
function StreetMap({ pin }: { pin: { x: number; y: number } }) {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
      <rect width="400" height="300" className="fill-muted" />
      <path d="M-10 230 C 80 200, 140 260, 230 225 S 360 190, 410 210 L410 260 C 340 245, 290 270, 220 275 S 70 250, -10 275 Z" className="fill-sky-200/70 dark:fill-sky-900/50" />
      <rect x="250" y="40" width="110" height="80" rx="10" className="fill-emerald-200/80 dark:fill-emerald-900/50" />
      <g className="fill-background/70">
        {[[20, 20, 90, 60], [130, 20, 100, 60], [20, 100, 90, 70], [130, 100, 100, 70], [250, 140, 110, 40]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="6" />)}
      </g>
      <g className="stroke-background" strokeWidth="10" strokeLinecap="round" fill="none">
        <path d="M0 90 H400" />
        <path d="M120 0 V300" />
        <path d="M240 0 V200" />
        <path d="M0 185 C 120 185, 200 130, 400 130" />
      </g>
      <g className="stroke-foreground/10" strokeWidth="1" fill="none">
        <path d="M0 90 H400 M120 0 V300 M240 0 V200" strokeDasharray="4 6" />
      </g>
      <circle cx={(pin.x / 100) * 400} cy={(pin.y / 100) * 300} r="22" className="fill-foreground/10" />
    </svg>
  );
}

/**
 * A small location card with a drawn map; click it to open a larger view with the address,
 * hours and a directions link. Escape or the close button shrinks it back.
 */
export default function ExpandMapCard({ place, className }: ExpandMapCardProps) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const id = useId();
  const pin = place.pin ?? { x: 52, y: 48 };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 30 };

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open]);

  const Pin = (
    <motion.span
      className="absolute -translate-x-1/2 -translate-y-full"
      style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
      animate={reduce ? undefined : { y: [0, -4, 0] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <MapPin className="size-8 fill-foreground text-background drop-shadow" aria-hidden="true" />
    </motion.span>
  );

  return (
    <div className={cn("w-full max-w-sm", className)}>
      <motion.button
        layoutId={`${id}-card`}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        transition={spring}
        className="relative block aspect-[4/3] w-full overflow-hidden rounded-3xl border text-left shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ borderRadius: 24 }}
      >
        <StreetMap pin={pin} />
        {Pin}
        <motion.span layoutId={`${id}-label`} transition={spring} className="absolute inset-x-3 bottom-3 rounded-2xl bg-background/90 p-3 shadow-sm backdrop-blur">
          <span className="block text-sm font-semibold">{place.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{place.address}</span>
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} aria-hidden="true" />
            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
              <motion.div
                layoutId={`${id}-card`}
                role="dialog"
                aria-modal="true"
                aria-label={`Map of ${place.name}`}
                transition={spring}
                className="pointer-events-auto relative aspect-[4/3] w-full max-w-2xl overflow-hidden border bg-card shadow-2xl"
                style={{ borderRadius: 28 }}
              >
                <StreetMap pin={pin} />
                {Pin}
                <button type="button" onClick={() => setOpen(false)} autoFocus aria-label="Close map" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-background/90 shadow-sm backdrop-blur focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <X className="size-4" aria-hidden="true" />
                </button>
                <motion.div layoutId={`${id}-label`} transition={spring} className="absolute inset-x-4 bottom-4 grid gap-3 rounded-2xl bg-background/95 p-4 shadow-lg backdrop-blur sm:grid-cols-[1fr_auto] sm:items-end">
                  <div className="min-w-0">
                    <p className="font-semibold">{place.name}</p>
                    <p className="text-sm text-muted-foreground">{place.address}</p>
                    {place.hours && <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground"><Clock className="size-3.5" aria-hidden="true" /> {place.hours}</p>}
                  </div>
                  {place.directionsHref && (
                    <a href={place.directionsHref} className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                      <Navigation className="size-4" aria-hidden="true" /> Directions
                    </a>
                  )}
                </motion.div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
