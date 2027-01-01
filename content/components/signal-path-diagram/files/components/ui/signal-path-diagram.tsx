"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SignalNode {
  id: string;
  label: string;
  icon: ReactNode;
  color: string;
}

export interface SignalPathDiagramProps {
  /** Where signals start. Press one to send it. */
  sources: SignalNode[];
  hub: { label: string; icon: ReactNode };
  /** Where they end up. */
  outputs: SignalNode[];
  /** Which outputs a source reaches; all of them when left out. */
  routes?: Record<string, string[]>;
  /** Milliseconds between two signals that start by themselves. 0 turns that off. */
  every?: number;
  className?: string;
}

interface Signal {
  key: number;
  from: number;
  /** 0 on the way in, 1 on the way out. */
  leg: 0 | 1;
}

const IN = 0.85;
const OUT = 0.95;

/**
 * Shows how things flow through a product. A signal leaves a source, lights up the middle and
 * splits to everything that listens. It runs by itself, and people can send their own.
 * On a phone the whole picture turns and flows from top to bottom.
 */
export default function SignalPathDiagram({ sources, hub, outputs, routes = {}, every = 1700, className }: SignalPathDiagramProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { amount: 0.3 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [signals, setSignals] = useState<Signal[]>([]);
  const [counts, setCounts] = useState<number[]>(() => outputs.map(() => 0));
  const key = useRef(0);
  const turn = useRef(0);
  const upright = size.w > 0 && size.w < 560;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const send = (from: number) => {
    key.current += 1;
    setSignals((s) => [...s.slice(-8), { key: key.current, from, leg: 0 }]);
  };

  useEffect(() => {
    if (!every || reduce || !seen) return;
    const t = setInterval(() => {
      turn.current += 1;
      key.current += 1;
      const next = { key: key.current, from: (turn.current * 2 + Math.floor(turn.current / sources.length)) % sources.length, leg: 0 as const };
      setSignals((s) => [...s.slice(-8), next]);
    }, every);
    return () => clearInterval(t);
  }, [every, reduce, seen, sources.length]);

  const goes = (from: number) => outputs.map((o, i) => ((routes[sources[from].id] ?? outputs.map((x) => x.id)).includes(o.id) ? i : -1)).filter((i) => i >= 0);
  const arrive = (s: Signal) => {
    if (s.leg === 0) return setSignals((all) => all.map((x) => (x.key === s.key ? { ...x, leg: 1 } : x)));
    setSignals((all) => all.filter((x) => x.key !== s.key));
    setCounts((c) => c.map((n, i) => (goes(s.from).includes(i) ? n + 1 : n)));
  };

  /** Middle of a node as a share of the box. */
  const spot = (side: "in" | "hub" | "out", i: number, n: number) => {
    const along = side === "hub" ? 0.5 : (i + 0.5) / n;
    const across = side === "in" ? 0.12 : side === "hub" ? 0.5 : 0.88;
    return upright ? { x: along, y: across } : { x: across, y: along };
  };
  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const [x0, y0, x1, y1] = [a.x * size.w, a.y * size.h, b.x * size.w, b.y * size.h];
    return upright ? `M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}` : `M${x0} ${y0}C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}`;
  };
  const mid = spot("hub", 0, 1);
  const wayIn = sources.map((_, i) => curve(spot("in", i, sources.length), mid));
  const wayOut = outputs.map((_, i) => curve(mid, spot("out", i, outputs.length)));
  const lit = signals.find((s) => s.leg === 1);

  const node = "grid size-14 place-items-center rounded-2xl border bg-background shadow-lg shadow-black/5 sm:size-16 [&_svg]:size-6";
  /** Names hang below the icons, so the lines always meet the middle of an icon. */
  const under = "absolute left-1/2 top-full mt-1.5 block w-20 -translate-x-1/2 text-balance text-center text-xs font-medium leading-tight sm:w-max sm:text-sm";
  const at = (p: { x: number; y: number }) => ({ left: `${p.x * 100}%`, top: `${p.y * 100}%` });

  return (
    <div ref={root} className={cn("relative h-[540px] w-full sm:h-[440px]", className)}>
      {size.w > 0 && (
        <svg aria-hidden="true" width={size.w} height={size.h} className="absolute inset-0" fill="none">
          {[...wayIn, ...wayOut].map((d, i) => (
            <path key={i} d={d} strokeWidth="2" className="stroke-foreground/12" />
          ))}
          {!reduce &&
            signals.flatMap((s) =>
              (s.leg === 0 ? [wayIn[s.from]] : goes(s.from).map((i) => wayOut[i])).map((d, n) => (
                <motion.path
                  key={`${s.key}-${s.leg}-${n}`}
                  d={d}
                  stroke={sources[s.from].color}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0.001, pathOffset: 0, opacity: 1 }}
                  animate={{ pathLength: [0.001, 0.22, 0.22, 0.001], pathOffset: [0, 0.18, 0.7, 1] }}
                  transition={{ duration: s.leg ? OUT : IN, ease: "linear", times: [0, 0.25, 0.78, 1] }}
                  onAnimationComplete={n === 0 ? () => arrive(s) : undefined}
                />
              )),
            )}
        </svg>
      )}

      {sources.map((s, i) => (
        <div key={s.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={at(spot("in", i, sources.length))}>
          <button type="button" onClick={() => (reduce ? setCounts((c) => c.map((n, o) => (goes(i).includes(o) ? n + 1 : n))) : send(i))} aria-label={`Send a signal from ${s.label}`} className="group relative block rounded-2xl focus-visible:outline-none">
            <span className={cn(node, "mx-auto transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background motion-reduce:transform-none")} style={{ color: s.color }}>
              {s.icon}
            </span>
            <span className={under}>{s.label}</span>
          </button>
        </div>
      ))}

      <div className="absolute -translate-x-1/2 -translate-y-1/2" style={at(mid)}>
        <div className="relative grid size-24 place-items-center rounded-[1.75rem] bg-foreground text-background shadow-xl shadow-black/20 sm:size-28 [&_svg]:size-9">
          <AnimatePresence>
            {lit && !reduce && <motion.span key={lit.key} aria-hidden="true" className="absolute inset-0 rounded-[1.75rem]" style={{ border: `3px solid ${sources[lit.from].color}` }} initial={{ opacity: 0.9, scale: 1 }} animate={{ opacity: 0, scale: 1.45 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} />}
          </AnimatePresence>
          {hub.icon}
        </div>
        <p className={cn(under, "mt-2 font-semibold sm:text-sm")}>{hub.label}</p>
      </div>

      {outputs.map((o, i) => (
        <div key={o.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={at(spot("out", i, outputs.length))}>
          <motion.div key={counts[i]} initial={counts[i] && !reduce ? { scale: 1.14 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} className={cn(node, "relative mx-auto")} style={{ color: o.color }}>
            {o.icon}
            {counts[i] > 0 && (
              <span className="absolute -right-2 -top-2 grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-semibold tabular-nums text-white" style={{ background: o.color }} aria-label={`${counts[i]} received`}>
                {counts[i]}
              </span>
            )}
          </motion.div>
          <p className={under}>{o.label}</p>
        </div>
      ))}
    </div>
  );
}
