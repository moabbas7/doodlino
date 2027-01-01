"use client";

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface PeelCornerProductCardProps {
  image: { src: string; alt: string };
  name: string;
  /** Short line under the name. */
  tagline?: string;
  price: string;
  /** What is printed under the sticker. */
  specs: { label: string; value: string }[];
  action?: ReactNode;
  /** Colour under the sticker. */
  color?: string;
  className?: string;
}

type P = [number, number];
const poly = (p: P[]) => (p.length > 2 ? `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})` : "polygon(0 0,0 0,0 0)");

/** Cuts the card along the fold x + y = k and gives the side that is kept. */
function cut(w: number, h: number, k: number, keep: boolean) {
  const box: P[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const out: P[] = [];
  const inside = ([x, y]: P) => (keep ? x + y <= k : x + y > k);
  box.forEach((a, i) => {
    const b = box[(i + 1) % 4];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) {
      const t = (k - a[0] - a[1]) / (b[0] + b[1] - a[0] - a[1]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
}

/**
 * A product card that is a sticker. Its corner lifts when you come near; drag it, or press the
 * button, and the picture peels away from the details printed underneath.
 */
export default function PeelCornerProductCard({ image, name, tagline, price, specs, action, color = "#f4c84a", className }: PeelCornerProductCardProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 360, h: 460 });
  const [open, setOpen] = useState(false);
  const drag = useRef<{ x: number; y: number; from: number; moved: boolean } | null>(null);
  /** How far the corner has been pulled, measured along both edges. */
  const pull = useMotionValue(46);
  const { w, h } = size;
  const wide = w * 0.98 + h * 0.42;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const to = (v: number) => animate(pull, v, reduce ? { duration: 0 } : { type: "spring", stiffness: 190, damping: 24 });
  const set = (next: boolean) => {
    setOpen(next);
    to(next ? wide : 46);
  };

  const front = useTransform(pull, (s) => poly(cut(w, h, w + h - s, true)));
  // The back of the sticker is the part that was cut off, mirrored over the fold.
  const back = useTransform(pull, (s) => poly(cut(w, h, w + h - s, false).map(([x, y]): P => [w + h - s - y, w + h - s - x])));
  const shine = useTransform(pull, (s) => {
    const k = w + h - s;
    const mid = (k / (w + h)) * 100;
    return `linear-gradient(135deg, #fff ${mid - 26}%, #f3f3f1 ${mid - 9}%, #d9d9d4 ${mid - 3}%, #fbfbfa ${mid - 0.6}%, #c9c9c4 ${mid}%)`;
  });
  const shade = useTransform(pull, (s) => {
    const mid = ((w + h - s) / (w + h)) * 100;
    return `linear-gradient(135deg, transparent ${mid}%, rgb(0 0 0 / .28) ${mid}%, transparent ${mid + 9}%)`;
  });

  const down = (e: PointerEvent) => {
    // The corner may still be lifting; from here on it follows the finger.
    pull.stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, from: pull.get(), moved: false };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const by = d.x - e.clientX + (d.y - e.clientY);
    if (Math.abs(by) > 6) d.moved = true;
    pull.set(Math.min(w + h * 0.6, Math.max(20, d.from + by)));
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) set(!open);
    else set(pull.get() > (d.from > wide / 2 ? wide * 0.82 : wide * 0.3));
  };

  return (
    <article
      ref={root}
      onPointerEnter={() => !open && !drag.current && to(78)}
      onPointerLeave={() => !open && !drag.current && to(46)}
      className={cn("relative aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl shadow-2xl shadow-black/15", className)}
      style={{ background: color }}
    >
      {/* What is printed underneath. */}
      <div id={`${id}-d`} aria-hidden={!open} inert={!open} className="absolute inset-0 flex flex-col justify-end p-6 text-[#1c1a14]">
        <dl className="ml-auto grid w-[68%] gap-2 text-sm">
          {specs.map((s) => (
            <div key={s.label} className="flex justify-between gap-3 border-b border-black/15 pb-2">
              <dt className="opacity-70">{s.label}</dt>
              <dd className="text-right font-semibold">{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex items-center justify-between gap-3 pr-16">
          <p className="text-2xl font-bold tracking-tight tabular-nums">{price}</p>
          {action}
        </div>
      </div>
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: shade }} />

      <motion.div className="absolute inset-0 bg-neutral-200" style={{ clipPath: front }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.src} alt={image.alt} draggable={false} className="size-full object-cover" />
        <div className="absolute inset-x-0 top-0 bg-linear-to-b from-white/85 to-transparent p-6 pb-16 text-[#1c1a14]">
          <h3 className="text-2xl font-bold leading-tight tracking-tight">{name}</h3>
          {tagline && <p className="mt-0.5 text-sm opacity-75">{tagline}</p>}
        </div>
      </motion.div>
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 drop-shadow-xl" style={{ clipPath: back, background: shine }} />

      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-d`}
        aria-label={open ? `Close the details of ${name}` : `Peel off to see the details of ${name}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => {
          drag.current = null;
          set(open);
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          set(!open);
        }}
        className={cn("absolute cursor-grab touch-none rounded-2xl focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[#1c1a14] active:cursor-grabbing", open ? "left-0 top-0 size-32" : "bottom-0 right-0 size-24")}
      />
    </article>
  );
}
