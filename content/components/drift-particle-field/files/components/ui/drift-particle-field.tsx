"use client";

import { useEffect, useImperativeHandle, useRef, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/utils";

export interface DriftParticleFieldHandle {
  /** Throw a burst of particles from a point (relative to the field), or from the centre. */
  burst: (x?: number, y?: number) => void;
}

export interface DriftParticleFieldProps {
  children?: ReactNode;
  /** Number of drifting particles. */
  count?: number;
  /** CSS colours. Leave empty to use the theme foreground colour. */
  colors?: string[];
  /** 0.5 = calm, 1 = normal, 2 = fast. */
  speed?: number;
  /** Base particle size in px. */
  size?: number;
  /** How strongly particles ease away from the pointer (0 to turn off). */
  repel?: number;
  /** Change this value to trigger a burst from the centre. */
  trigger?: number;
  /** Burst on click anywhere in the field. */
  burstOnClick?: boolean;
  ref?: Ref<DriftParticleFieldHandle>;
  className?: string;
}

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  color: string;
  life: number; // -1 = permanent
  tw: number;
}

/** Deterministic pseudo-random so the layout is stable between mounts. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * A canvas of softly drifting, twinkling particles that ease away from the pointer.
 * Bursts can be fired with the `trigger` prop, a ref `burst()` call or a click.
 */
export default function DriftParticleField({
  children,
  count = 120,
  colors,
  speed = 1,
  size = 1.6,
  repel = 1,
  trigger,
  burstOnClick = true,
  ref,
  className,
}: DriftParticleFieldProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<(x?: number, y?: number) => void>(() => {});

  useImperativeHandle(ref, () => ({ burst: (x, y) => burstRef.current(x, y) }), []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = rng(count * 7 + 3);
    let palette: string[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const mouse = { x: -9999, y: -9999 };
    let list: P[] = [];

    const readPalette = () => {
      if (colors && colors.length) palette = colors;
      else palette = [getComputedStyle(wrap).color || "#888"];
    };

    const spawn = (): P => ({
      x: rand() * w,
      y: rand() * h,
      vx: (rand() - 0.5) * 0.3 * speed,
      vy: (rand() - 0.5) * 0.3 * speed,
      r: size * (0.5 + rand() * 1.1),
      a: 0.25 + rand() * 0.6,
      color: palette[Math.floor(rand() * palette.length)] ?? "#888",
      life: -1,
      tw: rand() * Math.PI * 2,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      list = list.filter((p) => p.life > 0);
      for (let i = 0; i < count; i++) list.push(spawn());
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of list) {
        const twinkle = 0.65 + 0.35 * Math.sin(p.tw);
        const fade = p.life > 0 ? Math.min(1, p.life / 40) : 1;
        ctx.globalAlpha = p.a * twinkle * fade;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const step = () => {
      for (const p of list) {
        if (repel > 0) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14400 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = ((120 - d) / 120) * 0.6 * repel;
            p.x += (dx / d) * f;
            p.y += (dy / d) * f;
          }
        }
        p.x += p.vx;
        p.y += p.vy;
        p.tw += 0.03 * speed;
        if (p.life > 0) {
          p.vx *= 0.97;
          p.vy = p.vy * 0.97 + 0.02;
          p.life -= 1;
        } else {
          if (p.x < -5) p.x = w + 5;
          if (p.x > w + 5) p.x = -5;
          if (p.y < -5) p.y = h + 5;
          if (p.y > h + 5) p.y = -5;
        }
      }
      list = list.filter((p) => p.life === -1 || p.life > 0);
    };

    const loop = () => {
      step();
      draw();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (!raf && !reduce) raf = requestAnimationFrame(loop);
    };

    burstRef.current = (x, y) => {
      const cx = x ?? w / 2;
      const cy = y ?? h / 2;
      const n = 60;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + rand() * 0.3;
        const v = (1.5 + rand() * 3.5) * Math.max(0.6, speed);
        list.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * v,
          vy: Math.sin(ang) * v,
          r: size * (0.8 + rand() * 1.4),
          a: 0.9,
          color: palette[i % palette.length] ?? "#888",
          life: 60 + Math.floor(rand() * 40),
          tw: 0,
        });
      }
      if (reduce) {
        draw();
        return;
      }
      start();
    };

    readPalette();
    resize();
    draw();
    start();

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) start();
    });
    io.observe(wrap);

    const mo = new MutationObserver(() => {
      if (colors && colors.length) return;
      readPalette();
      for (const p of list) p.color = palette[0] ?? p.color;
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const onClick = (e: MouseEvent) => {
      if (!burstOnClick) return;
      if ((e.target as HTMLElement).closest("a,button,input,textarea,select,[role=button]")) return;
      const r = wrap.getBoundingClientRect();
      burstRef.current(e.clientX - r.left, e.clientY - r.top);
    };
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("click", onClick);
      burstRef.current = () => {};
    };
  }, [count, colors, speed, size, repel, burstOnClick]);

  useEffect(() => {
    if (trigger === undefined || trigger === 0) return;
    burstRef.current();
  }, [trigger]);

  return (
    <div ref={wrapRef} className={cn("relative isolate w-full overflow-hidden bg-background text-foreground", className)}>
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 -z-10" aria-hidden />
      {children}
    </div>
  );
}
