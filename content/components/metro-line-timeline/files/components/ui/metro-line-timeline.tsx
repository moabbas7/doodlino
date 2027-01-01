"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface MetroStop {
  date: string;
  title: string;
  body: string;
  /** Big moments get an interchange ring. */
  major?: boolean;
}

export interface MetroLineTimelineProps {
  stops: MetroStop[];
  /** Name of the line, shown in its badge. */
  line?: string;
  color?: string;
  defaultStop?: number;
  className?: string;
}

const STEP = 150;
const PAD = 86;
const HEIGHT = 296;
const MIDDLE = 148;
/** The line runs on three levels, like a real map. */
const LEVELS = [0, 0, -56, -56, 0, 56, 56, 0].map((y) => MIDDLE + y);

type Point = [x: number, y: number];

/** Straight runs joined by 45° pieces, with the length along the line at every corner. */
function route(count: number) {
  const at = Array.from({ length: count }, (_, i): Point => [PAD + i * STEP, LEVELS[i % LEVELS.length]]);
  const points: Point[] = [at[0]];
  const stations = [0];
  const run = [0];
  for (let i = 1; i < count; i++) {
    const [x0, y0] = at[i - 1];
    const [x1, y1] = at[i];
    const rise = Math.abs(y1 - y0);
    const flat = (x1 - x0 - rise) / 2;
    if (rise) points.push([x0 + flat, y0], [x1 - flat, y1]);
    points.push([x1, y1]);
    while (run.length < points.length) {
      const n = run.length;
      run.push(run[n - 1] + Math.hypot(points[n][0] - points[n - 1][0], points[n][1] - points[n - 1][1]));
    }
    stations.push(run[run.length - 1]);
  }
  return { at, points, run, stations, total: run[run.length - 1] };
}

function place({ points, run }: ReturnType<typeof route>, s: number) {
  let i = run.findIndex((r) => r >= s);
  if (i <= 0) i = 1;
  const [a, b] = [points[i - 1], points[i] ?? points[i - 1]];
  const t = run[i] === run[i - 1] ? 0 : (s - run[i - 1]) / (run[i] - run[i - 1]);
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, turn: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
}

/**
 * A timeline drawn as a metro line. Choose a stop and the train rides there, around the bends,
 * while the line behind it fills with colour. Left and right arrow keys go one stop on.
 */
export default function MetroLineTimeline({ stops, line = "M1", color = "#e0482f", defaultStop = 0, className }: MetroLineTimelineProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [stop, setStop] = useState(defaultStop);
  const scroller = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const map = route(stops.length);
  const width = PAD * 2 + (stops.length - 1) * STEP;
  const goal = map.stations[stop];
  const s = useMotionValue(map.stations[defaultStop]);
  const x = useTransform(s, (v) => place(map, v).x);
  const y = useTransform(s, (v) => place(map, v).y);
  const rotate = useTransform(s, (v) => place(map, v).turn);
  const left = useTransform(s, (v) => map.total - v);

  useEffect(() => {
    const ride = animate(s, goal, reduce ? { duration: 0 } : { duration: Math.min(1.6, 0.5 + Math.abs(goal - s.get()) / 700), ease: [0.45, 0, 0.2, 1] });
    return () => ride.stop();
  }, [goal, reduce, s]);

  useEffect(() => {
    const box = scroller.current;
    box?.scrollTo({ left: PAD + stop * STEP - box.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }, [stop, reduce]);

  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowRight: stop + 1, ArrowLeft: stop - 1, Home: 0, End: stops.length - 1 }[e.key];
    if (to === undefined || !stops[to]) return;
    e.preventDefault();
    setStop(to);
    tabs.current[to]?.focus({ preventScroll: true });
  };

  const d = map.points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
  const now = stops[stop];

  return (
    <section className={cn("w-full overflow-hidden rounded-3xl border bg-background", className)}>
      <div ref={scroller} className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div role="tablist" aria-label={`Line ${line}`} onKeyDown={onKey} className="relative mx-auto" style={{ width, height: HEIGHT }}>
          <svg aria-hidden="true" width={width} height={HEIGHT} className="absolute inset-0">
            <path d={d} fill="none" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" className="stroke-muted-foreground/20" />
            <motion.path d={d} fill="none" stroke={color} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={map.total} style={{ strokeDashoffset: left }} />
          </svg>
          {stops.map((it, i) => {
            const [px, py] = map.at[i];
            const reached = i <= stop;
            // Names stand on the outer side of the line, where no bend runs through them.
            const above = py < MIDDLE || (py === MIDDLE && i % 2 === 0);
            return (
              <button
                key={it.title}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-t${i}`}
                aria-selected={i === stop}
                aria-controls={`${id}-p`}
                tabIndex={i === stop ? 0 : -1}
                onClick={() => setStop(i)}
                className="group absolute size-14 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none"
                style={{ left: px, top: py }}
              >
                <span
                  aria-hidden="true"
                  className={cn("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-background transition-all duration-300 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-ring/50", it.major ? "size-7" : "size-5", !reached && "border-muted-foreground/40")}
                  style={reached ? { borderColor: color } : undefined}
                />
                <span className={cn("absolute left-1/2 w-36 -translate-x-1/2 text-center leading-tight", above ? "bottom-full mb-1" : "top-full mt-1")}>
                  <span className={cn("block text-sm transition-colors", i === stop ? "font-semibold" : "font-medium text-muted-foreground group-hover:text-foreground")}>{it.title}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{it.date}</span>
                </span>
              </button>
            );
          })}
          <svg aria-hidden="true" width={width} height={HEIGHT} className="pointer-events-none absolute inset-0">
            <motion.g style={{ x, y, rotate }}>
              <rect x="-24" y="-10" width="48" height="20" rx="8" fill={color} stroke="white" strokeWidth="3" />
              {[-15, -4, 7].map((w) => (
                <rect key={w} x={w} y="-4" width="8" height="8" rx="2" fill="white" />
              ))}
            </motion.g>
          </svg>
        </div>
      </div>

      <div id={`${id}-p`} role="tabpanel" aria-labelledby={`${id}-t${stop}`} className="flex min-h-36 items-start gap-4 border-t bg-card p-5 sm:p-7">
        <span aria-hidden="true" className="grid h-9 shrink-0 place-items-center rounded-lg px-2.5 text-sm font-bold text-white" style={{ background: color }}>
          {line}
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={stop} initial={reduce ? false : { opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -14 }} transition={{ duration: 0.2 }}>
            <p className="text-lg font-semibold leading-snug tracking-tight">{now.title}</p>
            <p className="text-sm text-muted-foreground">{now.date}</p>
            <p className="mt-2 max-w-prose text-pretty text-sm leading-relaxed">{now.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
