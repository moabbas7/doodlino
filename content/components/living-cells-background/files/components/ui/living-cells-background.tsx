"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface LivingCellsBackgroundProps {
  /** Size of one cell in pixels. */
  cell?: number;
  /** Generations in a second. */
  speed?: number;
  /** Colours a cell can be born with. */
  colors?: string[];
  /** How strong the cells are, 0 to 1. */
  strength?: number;
  children?: ReactNode;
  className?: string;
}

/** Two shapes that keep moving on their own, dropped in when it gets too quiet. */
const GLIDER = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
const ACORN = [[1, 0], [3, 1], [0, 2], [1, 2], [4, 2], [5, 2], [6, 2]];

/**
 * A background that is alive: Conway's Game of Life in soft rounded cells. The pointer sows new
 * ones, crowded places thin out, and nothing ever plays twice. It rests while off screen.
 */
export default function LivingCellsBackground({ cell = 22, speed = 5, colors = ["#3b6cf6", "#19a974", "#f2a51f"], strength = 0.5, children, className }: LivingCellsBackgroundProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const palette = colors.join();

  useEffect(() => {
    const el = host.current, cv = canvas.current, ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tones = palette.split(",");
    let w = 0, h = 0, cols = 0, rows = 0, frame = 0, last = 0, since = 0, on = true, seed = 7;
    let live = new Uint8Array(0), next = new Uint8Array(0), glow = new Float32Array(0), tone = new Uint8Array(0);
    const rand = () => ((seed = (seed * 16807) % 2147483647) & 0xfffffff) / 0x10000000;
    const at = (x: number, y: number) => ((y + rows) % rows) * cols + ((x + cols) % cols);
    const sow = (shape: number[][], x: number, y: number, flip: boolean) => {
      const t = Math.floor(rand() * tones.length);
      for (const [dx, dy] of shape) {
        const i = at(x + (flip ? -dx : dx), y + dy);
        live[i] = 1;
        tone[i] = t;
      }
    };

    const size = () => {
      const r = el.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(8, Math.ceil(w / cell));
      rows = Math.max(8, Math.ceil(h / cell));
      live = new Uint8Array(cols * rows);
      next = new Uint8Array(cols * rows);
      glow = new Float32Array(cols * rows);
      tone = new Uint8Array(cols * rows);
      for (let i = 0; i < live.length; i++) {
        live[i] = rand() < 0.2 ? 1 : 0;
        // Neighbours start out in the same colour.
        tone[i] = Math.floor(((i % cols) / cols + rand() * 0.25) * tones.length) % tones.length;
      }
      for (let n = 0; n < 6; n++) step();
      glow = Float32Array.from(live);
      draw();
    };
    const step = () => {
      let alive = 0;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          let n = 0, parent = 0;
          for (let dy = -1; dy < 2; dy++)
            for (let dx = -1; dx < 2; dx++) {
              if (!dx && !dy) continue;
              const j = at(x + dx, y + dy);
              if (live[j]) {
                n++;
                parent = tone[j];
              }
            }
          const i = y * cols + x;
          next[i] = n === 3 || (n === 2 && live[i]) ? 1 : 0;
          if (next[i] && !live[i]) tone[i] = parent;
          alive += next[i];
        }
      [live, next] = [next, live];
      if (alive < live.length * 0.07) sow(rand() < 0.5 ? ACORN : GLIDER, Math.floor(rand() * cols), Math.floor(rand() * rows), rand() < 0.5);
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < live.length; i++) {
        const g = glow[i];
        if (g < 0.02) continue;
        const s = (cell - 4) * (0.45 + 0.55 * g);
        ctx.globalAlpha = g * strength;
        ctx.fillStyle = tones[tone[i]];
        ctx.beginPath();
        ctx.roundRect((i % cols) * cell + (cell - s) / 2, Math.floor(i / cols) * cell + (cell - s) / 2, s, s, s * 0.32);
        ctx.fill();
      }
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(60, now - last);
      last = now;
      since += dt;
      if (since > 1000 / speed) {
        since = 0;
        step();
      }
      // Born quickly, gone slowly.
      for (let i = 0; i < glow.length; i++) glow[i] += (live[i] - glow[i]) * Math.min(1, dt / (live[i] ? 90 : 260));
      draw();
    };
    const run = (go: boolean) => {
      cancelAnimationFrame(frame);
      if (go && !calm) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    let px = -1, py = -1;
    const touch = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) / cell), y = Math.floor((e.clientY - r.top) / cell);
      if (calm || (x === px && y === py)) return;
      [px, py] = [x, y];
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 1]]) {
        const i = at(x + dx, y + dy);
        live[i] = 1;
        tone[i] = Math.floor(e.timeStamp / 900) % tones.length;
      }
    };

    size();
    const see = new IntersectionObserver(([e]) => run((on = e.isIntersecting) && !document.hidden));
    const shape = new ResizeObserver(() => (Math.abs(el.clientWidth - w) > 1 || Math.abs(el.clientHeight - h) > 1) && size());
    const hide = () => run(on && !document.hidden);
    see.observe(el);
    shape.observe(el);
    el.addEventListener("pointermove", touch, { passive: true });
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(frame);
      see.disconnect();
      shape.disconnect();
      el.removeEventListener("pointermove", touch);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [cell, speed, palette, strength]);

  return (
    <div ref={host} className={cn("relative isolate overflow-hidden", className)}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 -z-10 size-full" />
      {children}
    </div>
  );
}
