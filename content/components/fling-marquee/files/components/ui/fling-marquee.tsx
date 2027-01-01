"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface FlingMarqueeProps {
  children: ReactNode;
  /** What the row holds, for screen readers. */
  label: string;
  /** Pixels per second when nobody touches it. Below zero it runs to the right. */
  speed?: number;
  /** Space between two items, in pixels. */
  gap?: number;
  /** How far the items lean over at full speed, in degrees. */
  lean?: number;
  className?: string;
}

/**
 * An endless row that can be grabbed. Throw it and it races off, leaning into the turn, then
 * settles back to its own pace. It waits under the pointer, and arrow keys push it along.
 */
export default function FlingMarquee({ children, label, speed = 40, gap = 16, lean = 9, className }: FlingMarqueeProps) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const run = useRef({ v: 0, hold: false, rest: false, last: 0, at: 0, moved: 0 });
  const [copies, setCopies] = useState(2);
  const x = useMotionValue(0);
  const v = useMotionValue(0);
  const skewX = useTransform(v, (n) => Math.max(-lean, Math.min(lean, n / 110)));

  useEffect(() => {
    const see = new ResizeObserver(() => {
      const one = group.current?.offsetWidth ?? 0;
      if (one) setCopies(Math.min(12, Math.ceil((box.current?.clientWidth ?? 0) / one) + 1));
    });
    if (box.current) see.observe(box.current);
    if (group.current) see.observe(group.current);
    return () => see.disconnect();
  }, []);

  useAnimationFrame((_, ms) => {
    const r = run.current;
    const wide = group.current?.offsetWidth ?? 0;
    const dt = Math.min(ms, 60) / 1000;
    if (!wide) return;
    if (!r.hold) {
      const own = r.rest || reduce ? 0 : -speed;
      r.v += (own - r.v) * (1 - Math.exp(-dt * 2.1));
      x.set((((x.get() + r.v * dt) % wide) - wide) % wide);
    } else r.v *= Math.exp(-dt * 6);
    v.set(reduce ? 0 : r.v);
  });

  const down = (e: PointerEvent) => {
    if (e.button) return;
    Object.assign(run.current, { hold: true, last: e.clientX, at: e.timeStamp, moved: 0 });
  };
  const move = (e: PointerEvent) => {
    const r = run.current;
    if (!r.hold) return;
    const by = e.clientX - r.last;
    r.moved += Math.abs(by);
    // Only a real drag takes the pointer, so that links inside can still be pressed.
    if (r.moved > 5 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    const wide = group.current?.offsetWidth || 1;
    x.set((((x.get() + by) % wide) - wide) % wide);
    r.v = r.v * 0.6 + (by / Math.max(8, e.timeStamp - r.at)) * 1000 * 0.4;
    r.last = e.clientX;
    r.at = e.timeStamp;
  };
  const up = () => void (run.current.hold = false);
  const key = (e: KeyboardEvent) => {
    const push = { ArrowLeft: 900, ArrowRight: -900 }[e.key];
    if (!push) return;
    e.preventDefault();
    run.current.v = push;
  };
  const rest = (on: boolean) => {
    run.current.rest = on;
  };

  return (
    <div
      ref={box}
      role="group"
      aria-label={label}
      tabIndex={0}
      onKeyDown={key}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerEnter={(e) => e.pointerType === "mouse" && rest(true)}
      onPointerLeave={() => rest(false)}
      onFocus={() => rest(true)}
      onBlur={() => rest(false)}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (run.current.moved <= 5) return;
        e.preventDefault();
        e.stopPropagation();
      }}
      className={cn("w-full cursor-grab touch-pan-y select-none overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing", className)}
    >
      <motion.div style={{ x, skewX }} className="flex w-max">
        {Array.from({ length: copies }, (_, i) => (
          <div key={i} ref={i ? undefined : group} aria-hidden={i > 0} inert={i > 0} style={{ gap, paddingRight: gap }} className="flex shrink-0">
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
