"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface LeafFallBackgroundProps {
  colors?: string[];
  /** Leaves for every 100,000 square pixels. */
  density?: number;
  /** 1 is a calm afternoon. */
  speed?: number;
  /** Steady wind: above zero blows to the right. */
  wind?: number;
  children?: ReactNode;
  className?: string;
}

/** Outlines in a box from -10 to 10, stalk at the bottom: birch, ginkgo and willow. */
const SHAPES = [
  { leaf: "M0 9C-7 7-8 0-5-4-3-7-1-8 0-10 1-8 3-7 5-4 8 0 7 7 0 9Z", rib: "M0 13V-7M0 4-4 0M0 4 4 0M0-1-3-4M0-1 3-4" },
  { leaf: "M0 7C-2 3-6 1-10 0-9-5-5-9-1-9L0-5 1-9C5-9 9-5 10 0 6 1 2 3 0 7Z", rib: "M0 14V6M0 6-6-3M0 6 6-3M0 6-2-6M0 6 2-6" },
  { leaf: "M0 10C-4 5-4-4 0-11 4-4 4 5 0 10Z", rib: "M0 13V-9" },
];

/**
 * Leaves that rock, turn over and drift down behind your content. Sweep the pointer through them
 * and they are carried off with it. Draws only while it is on screen.
 */
export default function LeafFallBackground({ colors = ["#c8552b", "#e0a030", "#8f9a3c", "#a63d2a", "#d9803a"], density = 7, speed = 1, wind = 0.25, children, className }: LeafFallBackgroundProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const palette = colors.join();

  useEffect(() => {
    const box = root.current, cv = canvas.current, ctx = cv?.getContext("2d");
    if (!box || !cv || !ctx) return;
    const paint = palette.split(",");
    const paths = SHAPES.map((s) => ({ leaf: new Path2D(s.leaf), rib: new Path2D(s.rib) }));
    const any = (a: number, b: number) => a + Math.random() * (b - a);
    const make = (w: number, h: number) => {
      const near = any(0.35, 1);
      return { x: any(0, w), y: any(-h * 0.1, h), near, size: 0.6 + near * 1.15, kind: Math.floor(any(0, 3)), colour: paint[Math.floor(any(0, paint.length))], swing: any(0, 6.3), pace: any(0.7, 1.3), turn: any(0, 6.3), flip: any(0, 6.3), vx: 0, vy: 0 };
    };
    let w = 0, h = 0, frame = 0, seen = true, last = 0;
    let leaves: ReturnType<typeof make>[] = [];
    const hand = { x: -999, y: -999, vx: 0, vy: 0 };

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = box.clientWidth;
      h = box.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(160, Math.round((w * h * density) / 100000));
      leaves = leaves.slice(0, n);
      while (leaves.length < n) leaves.push(make(w, h));
      leaves.sort((a, b) => a.near - b.near);
    };
    const draw = (now: number) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      ctx.clearRect(0, 0, w, h);
      hand.vx *= 0.9;
      hand.vy *= 0.9;
      for (const l of leaves) {
        l.swing += dt * 1.5 * l.pace * speed;
        l.flip += dt * 1.1 * l.pace * speed + Math.abs(l.vx) * dt * 0.02;
        const reach = 1 - Math.hypot(l.x - hand.x, l.y - hand.y) / 150;
        if (reach > 0) {
          l.vx += hand.vx * reach * 0.12;
          l.vy += hand.vy * reach * 0.12;
        }
        l.vx *= 1 - dt * 1.4;
        l.vy *= 1 - dt * 1.4;
        l.x += (Math.sin(l.swing) * 34 + wind * 70 * l.near + l.vx) * dt * (0.5 + speed * 0.5);
        l.y += (26 + 40 * l.near + Math.cos(l.swing * 2) * 12) * dt * speed + l.vy * dt;
        l.turn += (Math.cos(l.swing) * 0.7 + l.vx * 0.01) * dt * speed;
        if (l.y > h + 30) Object.assign(l, { y: -30, x: any(-w * 0.15, w), vx: 0, vy: 0 });
        if (l.x > w + 40) l.x = -30;
        else if (l.x < -40) l.x = w + 30;
        const face = Math.cos(l.flip);
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.turn + Math.sin(l.swing) * 0.5);
        ctx.scale(l.size * (Math.abs(face) * 0.85 + 0.15), l.size);
        ctx.globalAlpha = 0.3 + l.near * 0.7;
        ctx.fillStyle = l.colour;
        ctx.fill(paths[l.kind].leaf);
        // The back of a leaf is paler.
        if (face < 0) {
          ctx.fillStyle = "rgb(255 255 255 / 0.28)";
          ctx.fill(paths[l.kind].leaf);
        }
        ctx.strokeStyle = "rgb(40 20 0 / 0.35)";
        ctx.lineWidth = 0.7;
        ctx.stroke(paths[l.kind].rib);
        ctx.restore();
      }
    };
    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (reduce) draw(last);
      else if (seen && !document.hidden) frame = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const q = box.getBoundingClientRect();
      const x = e.clientX - q.left, y = e.clientY - q.top;
      if (hand.x > -900) {
        hand.vx = hand.vx * 0.5 + (x - hand.x) * 6;
        hand.vy = hand.vy * 0.5 + (y - hand.y) * 6;
      }
      hand.x = x;
      hand.y = y;
    };
    const leave = () => void (hand.x = hand.y = -999);

    size();
    start();
    const resize = new ResizeObserver(() => {
      size();
      if (reduce) draw(last);
    });
    resize.observe(box);
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      start();
    });
    view.observe(box);
    document.addEventListener("visibilitychange", start);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", start);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
    };
  }, [palette, density, speed, wind, reduce]);

  return (
    <div ref={root} className={cn("relative isolate overflow-hidden bg-background", className)}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 -z-10 size-full" />
      {children}
    </div>
  );
}
