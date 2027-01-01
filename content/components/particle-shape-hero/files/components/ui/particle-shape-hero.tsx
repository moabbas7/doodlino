"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type ParticleShape = "sphere" | "torus" | "helix" | "cube";

const SHAPES: ParticleShape[] = ["sphere", "torus", "helix", "cube"];
const COUNT = 2200;

/** Deterministic 0–1 noise so every render places particles the same way. */
function rand(i: number) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function pointFor(shape: ParticleShape, i: number, n: number): [number, number, number] {
  const t = i / n;
  const j = (rand(i) - 0.5) * 0.03;
  switch (shape) {
    case "sphere": {
      const y = 1 - (2 * (i + 0.5)) / n;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.399963;
      return [Math.cos(a) * r + j, y + j, Math.sin(a) * r + j];
    }
    case "torus": {
      const u = t * Math.PI * 2;
      const v = i * 2.399963 * 3;
      const R = 0.72;
      const r = 0.3;
      return [(R + r * Math.cos(v)) * Math.cos(u) + j, r * Math.sin(v) + j, (R + r * Math.cos(v)) * Math.sin(u) + j];
    }
    case "helix": {
      const strand = i % 3;
      if (strand === 2) {
        // rungs between the two strands
        const k = Math.floor(i / 3) % 40;
        const a = (k / 40) * Math.PI * 6;
        const s = rand(i * 7) * 2 - 1;
        return [Math.cos(a) * 0.5 * s, (k / 40 - 0.5) * 2.2, Math.sin(a) * 0.5 * s];
      }
      const a = t * Math.PI * 6 + strand * Math.PI;
      return [Math.cos(a) * 0.5 + j * 2, (t - 0.5) * 2.2, Math.sin(a) * 0.5 + j * 2];
    }
    case "cube": {
      const face = i % 6;
      const u = rand(i) * 2 - 1;
      const v = rand(i + 0.37) * 2 - 1;
      const s = 0.72;
      const faces: [number, number, number][] = [
        [1, u, v],
        [-1, u, v],
        [u, 1, v],
        [u, -1, v],
        [u, v, 1],
        [u, v, -1],
      ];
      const [x, y, z] = faces[face];
      return [x * s, y * s, z * s];
    }
  }
}

function buildTargets(shape: ParticleShape) {
  const out = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const [x, y, z] = pointFor(shape, i, COUNT);
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

export function ParticleShapeHero({
  brand = "Nova",
  eyebrow = "Spatial AI, version 2",
  title = "A model that thinks in three dimensions.",
  description = "Nova reads depth, shape and motion from any camera, so your product can understand the room it lives in.",
  ctaLabel = "Request access",
  onCta,
  accent = "#a3ff3c",
  interval = 4500,
  className,
}: {
  brand?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  onCta?: () => void;
  /** Colour for every ninth particle and the call to action. */
  accent?: string;
  /** Milliseconds before morphing to the next shape. */
  interval?: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const section = useRef<HTMLElement>(null);
  const targets = useRef<Float32Array>(buildTargets("sphere"));
  const [shape, setShape] = useState<ParticleShape>("sphere");

  // Morph to the chosen shape, then queue the next one.
  useEffect(() => {
    targets.current = buildTargets(shape);
    const id = window.setTimeout(() => setShape(SHAPES[(SHAPES.indexOf(shape) + 1) % SHAPES.length]), interval);
    return () => window.clearTimeout(id);
  }, [shape, interval]);

  useEffect(() => {
    const el = canvas.current;
    const host = section.current;
    if (!el || !host) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pos = buildTargets("sphere");
    const ease = new Float32Array(COUNT).map((_, i) => 0.03 + rand(i * 3.1) * 0.05);
    let w = 0;
    let h = 0;
    let dpr = 1;
    let rotY = 0;
    let rotX = 0;
    const mouse = { x: 0, y: 0 };
    let raf = 0;
    let visible = true;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      el.width = w * dpr;
      el.height = h * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      mouse.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    host.addEventListener("pointermove", onMove);

    const rgb = (hex: string) => {
      const n = parseInt(hex.replace("#", ""), 16);
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };
    const accentRgb = rgb(accent);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const tg = targets.current;
      for (let i = 0; i < COUNT * 3; i++) {
        const k = still ? 1 : ease[(i / 3) | 0];
        pos[i] += (tg[i] - pos[i]) * k;
      }
      if (!still) rotY += 0.0035;
      rotX += (mouse.y * 0.45 - rotX) * 0.05;
      const ry = rotY + mouse.x * 0.6;
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const cx = Math.cos(rotX);
      const sx = Math.sin(rotX);
      const narrow = w < 768;
      const ox = (narrow ? w * 0.5 : w * 0.66) * dpr;
      const oy = (narrow ? h * 0.36 : h * 0.5) * dpr;
      const scale = Math.min(w, h) * (narrow ? 0.3 : 0.34) * dpr;
      ctx.clearRect(0, 0, el.width, el.height);
      for (let i = 0; i < COUNT; i++) {
        const x = pos[i * 3];
        const y = pos[i * 3 + 1];
        const z = pos[i * 3 + 2];
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y1 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const p = 2.8 / (2.8 + z2);
        const a = 0.18 + (1 - (z2 + 1) / 2) * 0.82;
        const size = (i % 9 === 0 ? 2.2 : 1.4) * p * dpr;
        ctx.fillStyle = `rgba(${i % 9 === 0 ? accentRgb : "255,255,255"},${a.toFixed(3)})`;
        ctx.fillRect(ox + x1 * scale * p, oy + y1 * scale * p, size, size);
      }
    };
    frame();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
    };
  }, [accent]);

  return (
    <section ref={section} className={cn("relative h-svh min-h-[600px] w-full overflow-hidden bg-[#07080a] text-white", className)}>
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-mono text-[18vw] leading-none font-bold tracking-tighter text-white/[0.05] uppercase select-none"
      >
        {shape}
      </p>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="flex items-center gap-2 font-mono text-sm font-semibold tracking-widest uppercase">
          <span className="size-2 rounded-full" style={{ background: accent }} />
          {brand}
        </span>
        <nav className="hidden gap-8 text-sm text-white/60 md:flex">
          {["Research", "Platform", "Pricing", "Docs"].map((l) => (
            <a key={l} href="#" className="transition-colors hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full border border-white/20 px-4 py-1.5 text-sm transition-colors hover:bg-white hover:text-black">
          Sign in
        </a>
      </header>

      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-8 px-6 pb-10 md:flex-row md:items-end md:justify-between md:px-10 md:pb-14">
        <div className="max-w-xl">
          <p className="font-mono text-xs tracking-[0.2em] text-white/50 uppercase">{eyebrow}</p>
          <h1 className="mt-4 text-4xl leading-[1.02] font-semibold tracking-tight text-balance md:text-6xl">{title}</h1>
          <p className="mt-5 max-w-md text-base text-white/60">{description}</p>
          <button
            type="button"
            onClick={onCta}
            className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold text-black transition-transform active:scale-95"
            style={{ background: accent }}
          >
            {ctaLabel}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
        <div role="group" aria-label="Particle shape" className="flex gap-1 rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur">
          {SHAPES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={shape === s}
              onClick={() => setShape(s)}
              className={cn(
                "rounded-full px-3.5 py-1.5 font-mono text-xs capitalize transition-colors",
                shape === s ? "bg-white text-black" : "text-white/60 hover:text-white",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ParticleShapeHero;
