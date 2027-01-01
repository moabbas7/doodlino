"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/utils";

export interface TwinkleSparklesHandle {
  /** Throw a burst of sparkles from a point (px, relative to the canvas), or from the centre. */
  burst: (x?: number, y?: number, count?: number) => void;
}

export interface TwinkleSparklesProps {
  /** Resting particles that drift and twinkle. */
  count?: number;
  /** Any CSS colours; theme variables like "var(--chart-2)" work. */
  colors?: string[];
  /** 1 is calm, 2 is lively. */
  speed?: number;
  /** Largest particle radius in px. */
  size?: number;
  /** Burst on click/tap inside the area. */
  burstOnClick?: boolean;
  className?: string;
}

type P = { x: number; y: number; vx: number; vy: number; r: number; phase: number; color: string; life: number; burst: boolean };

/**
 * A canvas of floating, twinkling sparkles that fills its parent. Call `burst()` through a ref (or click)
 * for a celebration. Pauses when off screen and stays still for reduced motion.
 */
const TwinkleSparkles = forwardRef<TwinkleSparklesHandle, TwinkleSparklesProps>(function TwinkleSparkles(
  { count = 70, colors = ["var(--foreground)"], speed = 1, size = 2.2, burstOnClick = true, className },
  ref,
) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const parts = useRef<P[]>([]);
  const dims = useRef({ w: 0, h: 0 });
  const palette = useRef<string[]>([]);

  const make = (burst: boolean, x?: number, y?: number): P => {
    const { w, h } = dims.current;
    const a = Math.random() * Math.PI * 2;
    const v = burst ? 1.5 + Math.random() * 3.5 : 0.05 + Math.random() * 0.2;
    return {
      x: x ?? Math.random() * w,
      y: y ?? Math.random() * h,
      vx: Math.cos(a) * v * speed,
      vy: Math.sin(a) * v * speed - (burst ? 0 : 0.05 * speed),
      r: (0.4 + Math.random() * 0.6) * size * (burst ? 1.2 : 1),
      phase: Math.random() * Math.PI * 2,
      color: palette.current[Math.floor(Math.random() * palette.current.length)] ?? "#888",
      life: burst ? 1 : Infinity,
      burst,
    };
  };

  useImperativeHandle(ref, () => ({
    burst: (x, y, n = 36) => {
      const { w, h } = dims.current;
      for (let i = 0; i < n; i++) parts.current.push(make(true, x ?? w / 2, y ?? h / 2));
    },
  }));

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Resolve CSS colours (including theme variables) once, on the canvas element.
    const probe = document.createElement("span");
    el.parentElement?.appendChild(probe);
    palette.current = colors.map((c) => {
      probe.style.color = c;
      return getComputedStyle(probe).color;
    });
    probe.remove();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fit = () => {
      const r = el.getBoundingClientRect();
      dims.current = { w: r.width, h: r.height };
      el.width = Math.round(r.width * dpr);
      el.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    parts.current = Array.from({ length: count }, () => make(false));

    let raf = 0;
    let visible = true;
    let t = 0;
    const draw = () => {
      const { w, h } = dims.current;
      ctx.clearRect(0, 0, w, h);
      t += 0.016 * speed;
      parts.current = parts.current.filter((p) => p.life > 0);
      for (const p of parts.current) {
        if (!reduce) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.burst) {
            p.vx *= 0.95;
            p.vy = p.vy * 0.95 + 0.04;
            p.life -= 0.012;
          } else {
            if (p.x < -5) p.x = w + 5;
            if (p.x > w + 5) p.x = -5;
            if (p.y < -5) p.y = h + 5;
            if (p.y > h + 5) p.y = -5;
          }
        }
        const tw = reduce ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + p.phase));
        ctx.globalAlpha = Math.max(0, Math.min(1, tw * (p.burst ? p.life : 1)));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        // A four-point star reads as a sparkle; tiny ones fall back to dots.
        if (p.r > 1.6) {
          const r = p.r * 1.6;
          ctx.moveTo(p.x, p.y - r);
          ctx.quadraticCurveTo(p.x, p.y, p.x + r, p.y);
          ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r);
          ctx.quadraticCurveTo(p.x, p.y, p.x - r, p.y);
          ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r);
        } else {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (visible) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = Boolean(e?.isIntersecting);
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, speed, size, colors.join("|")]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      onClick={(e) => {
        if (!burstOnClick) return;
        const r = e.currentTarget.getBoundingClientRect();
        for (let i = 0; i < 30; i++) parts.current.push(make(true, e.clientX - r.left, e.clientY - r.top));
      }}
      className={cn("absolute inset-0 h-full w-full", burstOnClick ? "cursor-crosshair" : "pointer-events-none", className)}
    />
  );
});

export default TwinkleSparkles;
