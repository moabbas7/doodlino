"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TrailTask {
  id: string;
  title: string;
  text: string;
  /** What the button says: "Invite the team". */
  action: string;
}
export interface SummitTrailChecklistProps {
  title: string;
  tasks: TrailTask[];
  defaultDone?: string[];
  /** Said once the flag is up. */
  finish?: string;
  onChange?: (done: string[]) => void;
  className?: string;
}

type Point = [number, number];
/** The path from the camp to the summit. Stops are spread along it, however many there are. */
const WAY: Point[] = [[36, 312], [120, 286], [196, 292], [262, 256], [214, 222], [168, 196], [226, 168], [286, 150], [262, 112], [300, 70]];

/** A smooth line through the points, cut into short pieces with the distance walked so far. */
const TRAIL = (() => {
  const out: { p: Point; at: number }[] = [];
  for (let i = 0; i < WAY.length - 1; i++) {
    const [a, b, c, d] = [WAY[Math.max(0, i - 1)], WAY[i], WAY[i + 1], WAY[Math.min(WAY.length - 1, i + 2)]];
    for (let k = i ? 1 : 0; k <= 16; k++) {
      const t = k / 16;
      const at = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
      const p: Point = [Math.round(at(0) * 100) / 100, Math.round(at(1) * 100) / 100];
      const last = out[out.length - 1];
      out.push({ p, at: last ? last.at + Math.hypot(p[0] - last.p[0], p[1] - last.p[1]) : 0 });
    }
  }
  const all = out[out.length - 1].at;
  return out.map((o) => ({ p: o.p, at: o.at / all }));
})();
const LINE = "M" + TRAIL.map((o) => o.p.join(" ")).join("L");
const spot = (share: number): Point => {
  const i = Math.max(1, TRAIL.findIndex((o) => o.at >= share - 1e-9));
  const a = TRAIL[i - 1], b = TRAIL[i];
  const t = Math.min(1, Math.max(0, (share - a.at) / (b.at - a.at || 1)));
  return [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t];
};

function Mountain({ walked, stops, done }: { walked: MotionValue<number>; stops: number; done: number }) {
  const sky = `sky-${useId().replace(/:/g, "")}`;
  const x = useTransform(walked, (s) => spot(s)[0]);
  const y = useTransform(walked, (s) => spot(s)[1]);
  const morning = useTransform(walked, [0, 1], [0, 1]);
  const sun = useTransform(walked, [0, 1], [250, 74]);
  return (
    <svg viewBox="0 0 400 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={`${sky}-n`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#1f2f5c" />
          <stop offset="1" stopColor="#b77c8c" />
        </linearGradient>
        <linearGradient id={`${sky}-d`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#5aa7dc" />
          <stop offset="1" stopColor="#fbe6c4" />
        </linearGradient>
      </defs>
      <rect width="400" height="360" fill={`url(#${sky}-n)`} />
      <motion.rect width="400" height="360" fill={`url(#${sky}-d)`} style={{ opacity: morning }} />
      <motion.circle cx="92" cy={sun} r="26" fill="#fff3d0" />
      <path d="M-10 250 60 168 112 214 176 120 236 190 290 128 410 240V370H-10Z" fill="#7d93bb" opacity="0.75" />
      <path d="M-10 330C60 296 116 268 160 226 210 178 256 110 300 70 330 104 372 176 410 220V370H-10Z" fill="#3f5c8d" />
      <path d="M300 70C282 87 266 107 250 127L268 122 280 136 294 118 308 132 322 116 337 124C324 104 311 83 300 70Z" fill="#f4f8ff" />
      <path d="M-10 352C80 312 180 318 260 300 320 288 370 296 410 282V370H-10Z" fill="#22375f" />
      <path d={LINE} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 8" />
      <motion.path d={LINE} fill="none" stroke="#ffd15c" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: walked }} />
      {Array.from({ length: stops }, (_, i) => {
        const [sx, sy] = spot((i + 1) / stops);
        return i < stops - 1 && <circle key={i} cx={sx} cy={sy} r="5" fill={i < done ? "#ffd15c" : "#22375f"} stroke="#fff" strokeWidth="2" />;
      })}
      <path d="M300 70V34" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      <motion.path d="M300 35C310 30 316 40 330 35V52C316 57 310 47 300 52Z" fill="#ff5a3c" initial={false} animate={{ scaleY: done === stops ? 1 : 0, opacity: done === stops ? 1 : 0 }} transition={{ type: "spring", stiffness: 200, damping: 14, delay: done === stops ? 0.7 : 0 }} style={{ transformOrigin: "300px 52px" }} />
      <motion.g style={{ x, y }}>
        <circle r="9" cy="-9" fill="#ff5a3c" stroke="#fff" strokeWidth="2.5" />
        <path d="M-4-1 0 5 4-1Z" fill="#fff" />
        <circle r="3" cy="-9" fill="#fff" />
      </motion.g>
    </svg>
  );
}

/**
 * Getting started as a walk up a mountain. Every task you finish moves the pin along the trail,
 * morning breaks on the way, and the flag goes up at the top.
 */
export default function SummitTrailChecklist({ title, tasks, defaultDone = [], finish = "You made it to the top.", onChange, className }: SummitTrailChecklistProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [done, setDone] = useState<string[]>(defaultDone);
  const [open, setOpen] = useState<string | undefined>(tasks.find((t) => !defaultDone.includes(t.id))?.id);
  const share = done.length / tasks.length;
  const walked = useMotionValue(share);

  useEffect(() => {
    const run = animate(walked, share, { duration: reduce ? 0 : 1.1, ease: [0.45, 0.05, 0.3, 1] });
    return () => run.stop();
  }, [share, walked, reduce]);

  const toggle = (key: string) => {
    const next = done.includes(key) ? done.filter((d) => d !== key) : [...done, key];
    setDone(next);
    onChange?.(next);
    setOpen(next.includes(key) ? tasks.find((t) => !next.includes(t.id))?.id : key);
  };

  return (
    <section aria-labelledby={`${id}-title`} className={cn("grid w-full max-w-5xl overflow-hidden rounded-3xl border bg-background md:grid-cols-[1.1fr_1fr]", className)}>
      <div className="relative min-h-64 md:order-2">
        <Mountain walked={walked} stops={tasks.length} done={done.length} />
      </div>
      <div className="p-5 sm:p-8">
        <h2 id={`${id}-title`} className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h2>
        <p role="status" className="mt-2 text-muted-foreground">
          {done.length === tasks.length ? finish : `${done.length} of ${tasks.length} done`}
        </p>
        <ul className="mt-6 space-y-1">
          {tasks.map((t) => {
            const ok = done.includes(t.id), on = open === t.id;
            return (
              <li key={t.id} className={cn("rounded-2xl transition-colors", on && "bg-muted/70")}>
                <div className="flex items-center gap-1 pl-2">
                  <button type="button" role="checkbox" aria-checked={ok} aria-label={t.title} onClick={() => toggle(t.id)} className="grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className={cn("grid size-6 place-items-center rounded-full border-2 transition-colors", ok ? "border-[#ff5a3c] bg-[#ff5a3c] text-white" : "border-foreground/30 text-transparent hover:border-foreground")}>
                      <Check className="size-3.5" strokeWidth={3.5} aria-hidden="true" />
                    </span>
                  </button>
                  <button type="button" aria-expanded={on} aria-controls={`${id}-${t.id}`} onClick={() => setOpen(on ? undefined : t.id)} className={cn("min-h-12 flex-1 rounded-xl px-1 text-left font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", ok && "text-muted-foreground line-through decoration-1")}>
                    {t.title}
                  </button>
                </div>
                <div id={`${id}-${t.id}`}>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25 }} className="overflow-hidden">
                        <div className="pb-4 pl-14 pr-4">
                          <p className="text-pretty text-sm text-muted-foreground">{t.text}</p>
                          <button type="button" onClick={() => toggle(t.id)} className="mt-3 h-10 rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                            {ok ? "Open again" : t.action}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
