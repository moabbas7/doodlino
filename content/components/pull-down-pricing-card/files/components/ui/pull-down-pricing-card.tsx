"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PullDownStep {
  /** Name of the plan when the blind hangs here. */
  name: string;
  price: number;
  /** What this step adds to the ones above it. */
  adds: string[];
}
export interface PullDownPricingCardProps {
  steps: PullDownStep[];
  currency?: string;
  /** After the price, such as "a month". */
  per?: string;
  defaultStep?: number;
  /** Gets the chosen step. */
  action: (step: PullDownStep) => ReactNode;
  /** Colour of the blind. */
  color?: string;
  className?: string;
}

/**
 * One pricing card you pull down like a blind. Every notch brings more features into view and the
 * price goes along, so you stop where it is enough. Works with a drag, the arrow keys or a tap.
 */
export default function PullDownPricingCard({ steps, currency = "$", per = "a month", defaultStep = 0, action, color = "#2f5d50", className }: PullDownPricingCardProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const list = useRef<HTMLDivElement>(null);
  const start = useRef<{ y: number; h: number; moved: boolean } | null>(null);
  const [at, setAt] = useState(defaultStep);
  const [stops, setStops] = useState<number[]>([]);
  const [price, setPrice] = useState(steps[defaultStep].price);
  const height = useMotionValue(0);
  const cost = useMotionValue(steps[defaultStep].price);
  const pull = useMotionValue(0);
  const cord = useTransform(pull, [0, 1], [0, 9]);
  useMotionValueEvent(cost, "change", (v) => setPrice(Math.round(v)));

  // A stop is the lower edge of a step, whatever the text wraps to.
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const read = () => setStops([...el.children].map((c) => (c as HTMLElement).offsetTop + (c as HTMLElement).offsetHeight));
    read();
    const see = new ResizeObserver(read);
    see.observe(el);
    return () => see.disconnect();
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (!stops.length || start.current?.moved) return;
    const still = first.current || reduce;
    first.current = false;
    const run = animate(height, stops[at], still ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 19 });
    return () => run.stop();
  }, [at, stops, height, reduce]);
  useEffect(() => {
    const run = animate(cost, steps[at].price, { duration: reduce ? 0 : 0.35, ease: "easeOut" });
    return () => run.stop();
  }, [at, steps, cost, reduce]);

  const nearest = (h: number) => stops.reduce((best, s, i) => (Math.abs(s - h) < Math.abs(stops[best] - h) ? i : best), 0);
  const move = (e: PointerEvent) => {
    const g = start.current;
    if (!g) return;
    const dy = e.clientY - g.y;
    if (!g.moved && Math.abs(dy) < 5) return;
    g.moved = true;
    const min = stops[0], max = stops[stops.length - 1], h = g.h + dy;
    // Past the ends it only gives a little.
    height.set(h < min ? min + (h - min) * 0.15 : h > max ? max + (h - max) * 0.15 : h);
    setAt(nearest(h));
  };
  const up = () => {
    const g = start.current;
    start.current = null;
    animate(pull, 0, { type: "spring", stiffness: 500, damping: 12 });
    if (!g) return;
    if (!g.moved) return setAt((at + 1) % steps.length);
    animate(height, stops[at], reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 17 });
  };
  const key = (e: KeyboardEvent) => {
    const to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: steps.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setAt(Math.max(0, Math.min(steps.length - 1, to)));
  };

  return (
    <div className={cn("w-full max-w-[380px]", className)}>
      <div aria-hidden="true" className="relative z-10 mx-[-10px] h-5 rounded-full shadow-lg shadow-black/25" style={{ background: `linear-gradient(color-mix(in oklab, ${color}, white 26%), ${color} 45%, color-mix(in oklab, ${color}, black 38%))` }} />
      <div className="relative -mt-2 rounded-b-[6px] pt-2 text-white shadow-2xl shadow-black/25" style={{ background: color }}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-b-[6px] bg-[linear-gradient(rgb(0_0_0/0.28),transparent_26px),repeating-linear-gradient(0deg,rgb(255_255_255/0.05)_0_1px,transparent_1px_5px)]" />
        <div className="relative px-7 pb-5 pt-8">
          <p className="text-xl font-semibold">{steps[at].name}</p>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-6xl font-semibold tracking-tight tabular-nums">
              {currency}
              {price}
            </span>
            <span className="text-white/75">{per}</span>
          </p>
          <div className="mt-5">{action(steps[at])}</div>
        </div>
        <motion.div style={{ height }} className="relative overflow-hidden">
          <div ref={list} className="absolute inset-x-0 top-0">
            {steps.map((s, i) => (
              <ul key={s.name} aria-hidden={i > at} className={cn("mx-7 space-y-2.5 border-t border-white/20 py-4 transition-opacity duration-300", i > at && "opacity-40")}>
                {s.adds.map((a) => (
                  <li key={a} className="flex gap-3 text-[15px] leading-snug">
                    <Check className="mt-0.5 size-4 shrink-0" strokeWidth={3} aria-hidden="true" />
                    {a}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </motion.div>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Size of the plan"
          aria-orientation="vertical"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={at + 1}
          aria-valuetext={`${steps[at].name}, ${currency}${steps[at].price} ${per}`}
          aria-describedby={`${id}-how`}
          onKeyDown={key}
          onPointerDown={(e) => {
            start.current = { y: e.clientY, h: height.get(), moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
            animate(pull, 1, { duration: 0.12 });
          }}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="group relative flex h-12 cursor-grab touch-none items-center justify-center rounded-b-[6px] outline-none active:cursor-grabbing"
          style={{ background: `color-mix(in oklab, ${color}, black 24%)` }}
        >
          <span aria-hidden="true" className="flex items-center gap-2">
            {steps.map((s, i) => (
              <span key={s.name} className={cn("h-1.5 rounded-full bg-white transition-all duration-300", i === at ? "w-7" : "w-1.5 opacity-40")} />
            ))}
          </span>
          <motion.span aria-hidden="true" style={{ y: cord }} className="absolute left-1/2 top-full flex -translate-x-1/2 flex-col items-center">
            <span className="h-9 w-[2px] bg-foreground/45" />
            <span className="size-7 rounded-full border-[5px] border-foreground/60 transition-colors group-hover:border-foreground group-focus-visible:border-foreground group-focus-visible:ring-4 group-focus-visible:ring-ring/45" />
          </motion.span>
        </div>
      </div>
      <p id={`${id}-how`} className="mt-20 text-center text-sm text-muted-foreground">
        Pull the ring until it is enough.
      </p>
    </div>
  );
}
