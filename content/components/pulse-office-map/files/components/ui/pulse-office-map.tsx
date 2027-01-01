"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Clock3, MapPin, Users } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface MapLocation {
  id: string;
  city: string;
  country: string;
  /** Longitude, -180 to 180. */
  lon: number;
  /** Latitude, -60 to 75. */
  lat: number;
  people?: number;
  timezone?: string;
  /** The hub every arc starts from. */
  hub?: boolean;
}

export interface PulseOfficeMapProps {
  title?: string;
  subtitle?: string;
  locations?: MapLocation[];
  className?: string;
}

const DEFAULT_LOCATIONS: MapLocation[] = [
  { id: "lis", city: "Lisbon", country: "Portugal", lon: -9.1, lat: 38.7, people: 64, timezone: "UTC+0", hub: true },
  { id: "nyc", city: "New York", country: "United States", lon: -74, lat: 40.7, people: 38, timezone: "UTC−5" },
  { id: "sfo", city: "San Francisco", country: "United States", lon: -122.4, lat: 37.8, people: 22, timezone: "UTC−8" },
  { id: "sao", city: "São Paulo", country: "Brazil", lon: -46.6, lat: -23.5, people: 17, timezone: "UTC−3" },
  { id: "nbo", city: "Nairobi", country: "Kenya", lon: 36.8, lat: -1.3, people: 12, timezone: "UTC+3" },
  { id: "blr", city: "Bengaluru", country: "India", lon: 77.6, lat: 12.9, people: 41, timezone: "UTC+5:30" },
  { id: "sin", city: "Singapore", country: "Singapore", lon: 103.8, lat: 1.35, people: 19, timezone: "UTC+8" },
  { id: "tyo", city: "Tokyo", country: "Japan", lon: 139.7, lat: 35.7, people: 26, timezone: "UTC+9" },
  { id: "syd", city: "Sydney", country: "Australia", lon: 151.2, lat: -33.9, people: 14, timezone: "UTC+10" },
];

/* Rough continent outlines (lon, lat). Good enough for a dotted map at this size. */
const LAND: [number, number][][] = [
  [[-168, 65], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-53, 47], [-66, 44], [-76, 35], [-81, 25], [-90, 29], [-97, 26], [-105, 20], [-95, 16], [-83, 9], [-78, 8], [-88, 15], [-105, 22], [-112, 30], [-118, 33], [-124, 40], [-124, 48], [-135, 57], [-150, 60], [-165, 60]],
  [[-55, 60], [-45, 60], [-20, 70], [-20, 80], [-60, 82], [-70, 76], [-55, 68]],
  [[-80, 8], [-60, 10], [-50, 0], [-35, -5], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-72, -50], [-73, -35], [-71, -18], [-80, -5]],
  [[-10, 36], [-9, 43], [-2, 47], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [45, 68], [70, 73], [100, 76], [140, 72], [180, 68], [178, 62], [160, 60], [155, 52], [140, 45], [135, 35], [122, 30], [121, 23], [110, 20], [106, 10], [100, 13], [100, 3], [98, 8], [92, 20], [80, 15], [77, 8], [72, 20], [66, 25], [57, 25], [52, 17], [44, 12], [38, 20], [34, 28], [35, 36], [28, 37], [26, 40], [22, 37], [20, 40], [15, 38], [12, 44], [3, 42], [-2, 37]],
  [[-17, 15], [-17, 22], [-10, 30], [-6, 35], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 11], [42, -2], [40, -15], [35, -25], [20, -35], [18, -30], [12, -17], [13, -5], [9, 4], [-8, 4], [-14, 10]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -10], [146, -19], [153, -26], [150, -37], [140, -38], [130, -32], [115, -35]],
  [[-6, 50], [1, 51], [-2, 56], [-5, 58], [-6, 55]],
  [[130, 31], [136, 34], [141, 38], [142, 45], [140, 41], [133, 33]],
  [[95, 5], [105, -6], [115, -8], [125, -8], [140, -3], [150, -6], [140, -9], [120, -5], [110, -3], [100, 0]],
  [[44, -25], [48, -25], [50, -15], [47, -13]],
  [[168, -46], [174, -41], [178, -38], [173, -35]],
];

const W = 1000;
const H = 460;
const LAT_TOP = 78;
const LAT_BOTTOM = -58;
const project = (lon: number, lat: number) => ({
  x: ((lon + 180) / 360) * W,
  y: ((LAT_TOP - lat) / (LAT_TOP - LAT_BOTTOM)) * H,
});

function inside(lon: number, lat: number, poly: [number, number][]) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

const STEP = 2.6;
const DOTS: { x: number; y: number }[] = [];
for (let lat = LAT_TOP; lat >= LAT_BOTTOM; lat -= STEP) {
  for (let lon = -180; lon <= 180; lon += STEP) {
    if (LAND.some((p) => inside(lon, lat, p))) DOTS.push(project(lon, lat));
  }
}

function arcPath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  return `M ${a.x} ${a.y} Q ${mx} ${my - dist * 0.35} ${b.x} ${b.y}`;
}

/** A dotted SVG world map with animated connection arcs from a hub to every office, plus accessible marker cards. */
export default function PulseOfficeMap({
  title = "Connect with teams and clients worldwide",
  subtitle = "Nine studios across five continents, so someone is always online for your project.",
  locations = DEFAULT_LOCATIONS,
  className,
}: PulseOfficeMapProps) {
  const reduce = useReducedMotion();
  const hub = locations.find((l) => l.hub) ?? locations[0];
  const [active, setActive] = useState<string | null>(null);
  const activeLoc = locations.find((l) => l.id === active) ?? null;
  const total = locations.reduce((n, l) => n + (l.people ?? 0), 0);
  const h = hub ? project(hub.lon, hub.lat) : { x: 0, y: 0 };

  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-12 sm:px-6", className)}>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <h2 className="text-[clamp(1.7rem,3.4vw,2.5rem)] leading-tight font-semibold tracking-tight text-balance text-foreground">
            {title}
          </h2>
          <p className="mt-3 text-pretty text-muted-foreground">{subtitle}</p>
        </div>
        <dl className="flex gap-6 text-sm">
          <div>
            <dt className="text-muted-foreground">Offices</dt>
            <dd className="text-2xl font-semibold text-foreground tabular-nums">{locations.length}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">People</dt>
            <dd className="text-2xl font-semibold text-foreground tabular-nums">{total}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Time zones</dt>
            <dd className="text-2xl font-semibold text-foreground tabular-nums">
              {new Set(locations.map((l) => l.timezone)).size}
            </dd>
          </div>
        </dl>
      </div>

      <div className="relative mt-8 overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-sm sm:p-4">
        <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" aria-hidden>
            <g className="fill-muted-foreground/25">
              {DOTS.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r={2.1} />
              ))}
            </g>
            {hub &&
              locations
                .filter((l) => l.id !== hub.id)
                .map((l, i) => {
                  const p = project(l.lon, l.lat);
                  const d = arcPath(h, p);
                  const on = active === null || active === l.id;
                  return (
                    <g key={l.id} className="text-primary">
                      <motion.path
                        d={d}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={active === l.id ? 2 : 1.25}
                        strokeLinecap="round"
                        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: on ? 0.75 : 0.15 }}
                        transition={{ duration: reduce ? 0 : 1.4, delay: reduce ? 0 : 0.2 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                      />
                      {!reduce && (
                        <circle r={3} fill="currentColor" opacity={on ? 1 : 0.2}>
                          <animateMotion dur={`${2.8 + (i % 3) * 0.6}s`} begin={`${1.4 + i * 0.2}s`} repeatCount="indefinite" path={d} />
                        </circle>
                      )}
                    </g>
                  );
                })}
          </svg>

          {locations.map((l) => {
            const p = project(l.lon, l.lat);
            const isActive = active === l.id;
            return (
              <button
                key={l.id}
                type="button"
                aria-label={`${l.city}, ${l.country}${l.people ? `, ${l.people} people` : ""}${l.hub ? ", headquarters" : ""}`}
                aria-pressed={isActive}
                onMouseEnter={() => setActive(l.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(l.id)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(isActive ? null : l.id)}
                className="group absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
              >
                <span
                  className={cn(
                    "absolute inset-1 rounded-full bg-primary/30 motion-safe:animate-ping",
                    !l.hub && !isActive && "hidden",
                  )}
                  aria-hidden
                />
                <span
                  className={cn(
                    "relative rounded-full border-2 border-card bg-primary shadow transition-transform",
                    l.hub ? "size-3.5" : "size-2.5",
                    isActive && "scale-150",
                  )}
                  aria-hidden
                />
              </button>
            );
          })}

          <AnimatePresence>
            {activeLoc && (
              <motion.div
                key={activeLoc.id}
                role="status"
                initial={{ opacity: 0, y: reduce ? 0 : 6, scale: reduce ? 1 : 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-none absolute z-10 w-48 -translate-x-1/2 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-lg"
                style={{
                  left: `${Math.min(88, Math.max(12, (project(activeLoc.lon, activeLoc.lat).x / W) * 100))}%`,
                  ...(project(activeLoc.lon, activeLoc.lat).y / H > 0.5
                    ? { bottom: `${100 - (project(activeLoc.lon, activeLoc.lat).y / H) * 100 + 4}%` }
                    : { top: `${(project(activeLoc.lon, activeLoc.lat).y / H) * 100 + 4}%` }),
                }}
              >
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <MapPin className="size-3.5 text-primary" aria-hidden />
                  {activeLoc.city}
                  {activeLoc.hub && (
                    <span className="ml-auto rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">HQ</span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{activeLoc.country}</p>
                <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
                  {activeLoc.people != null && (
                    <span className="flex items-center gap-1">
                      <Users className="size-3" aria-hidden />
                      {activeLoc.people}
                    </span>
                  )}
                  {activeLoc.timezone && (
                    <span className="flex items-center gap-1">
                      <Clock3 className="size-3" aria-hidden />
                      {activeLoc.timezone}
                    </span>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Office list">
        {locations.map((l) => (
          <li key={l.id}>
            <button
              type="button"
              onMouseEnter={() => setActive(l.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(l.id)}
              onBlur={() => setActive(null)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active === l.id ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <span className={cn("size-1.5 rounded-full", active === l.id ? "bg-primary-foreground" : "bg-primary")} aria-hidden />
              {l.city}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
