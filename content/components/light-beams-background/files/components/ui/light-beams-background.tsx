"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface LightBeamsBackgroundProps {
  children?: ReactNode;
  /** Number of beams. */
  beams?: number;
  /** Beam hues in degrees; picked in turn. */
  hues?: number[];
  /** 0.5 = calm, 1 = normal, 2 = fast. */
  speed?: number;
  className?: string;
}

const DEFAULT_HUES = [190, 215, 260, 285];

interface Beam {
  x: number;
  y: number;
  width: number;
  length: number;
  angle: number;
  speed: number;
  hue: number;
  opacity: number;
  pulse: number;
  pulseSpeed: number;
}

/**
 * Soft, slanted beams of light that rise slowly behind your content, drawn on one canvas
 * with a blur filter. Pauses when off screen and shows a still frame for reduced motion.
 */
export default function LightBeamsBackground({
  children,
  beams = 22,
  hues = DEFAULT_HUES,
  speed = 1,
  className,
}: LightBeamsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !wrap || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let list: Beam[] = [];

    const make = (i: number, scatter: boolean): Beam => ({
      x: (w / beams) * i + ((i * 53) % 40) - 20,
      y: scatter ? ((i * 97) % 100) / 100 * h * 1.4 : h + 120,
      width: 40 + ((i * 29) % 70),
      length: h * (1.2 + ((i * 13) % 10) / 10),
      angle: -35 + ((i * 7) % 10),
      speed: (0.35 + ((i * 17) % 10) / 14) * speed,
      hue: hues[i % hues.length] ?? 220,
      opacity: 0.12 + ((i * 11) % 10) / 60,
      pulse: i,
      pulseSpeed: 0.012 + ((i * 3) % 10) / 500,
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
      list = Array.from({ length: beams }, (_, i) => make(i, true));
    };

    const drawBeam = (b: Beam) => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate((b.angle * Math.PI) / 180);
      const alpha = b.opacity * (0.75 + Math.sin(b.pulse) * 0.25);
      const g = ctx.createLinearGradient(0, 0, 0, b.length);
      g.addColorStop(0, `hsla(${b.hue}, 85%, 65%, 0)`);
      g.addColorStop(0.15, `hsla(${b.hue}, 85%, 65%, ${alpha * 0.6})`);
      g.addColorStop(0.5, `hsla(${b.hue}, 85%, 65%, ${alpha})`);
      g.addColorStop(0.85, `hsla(${b.hue}, 85%, 65%, ${alpha * 0.6})`);
      g.addColorStop(1, `hsla(${b.hue}, 85%, 65%, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(-b.width / 2, 0, b.width, b.length);
      ctx.restore();
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.filter = "blur(32px)";
      list.forEach((b, i) => {
        if (!reduce) {
          b.y -= b.speed;
          b.pulse += b.pulseSpeed;
          if (b.y + b.length < -120) list[i] = make(i, false);
        }
        drawBeam(b);
      });
      ctx.filter = "none";
      if (!reduce && visible) raf = requestAnimationFrame(frame);
    };

    resize();
    frame();

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) frame();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = !!e?.isIntersecting;
      if (visible && !was && !reduce) raf = requestAnimationFrame(frame);
    });
    io.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [beams, hues, speed]);

  return (
    <div ref={wrapRef} className={cn("relative isolate min-h-[520px] w-full overflow-hidden bg-neutral-950 text-white", className)}>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 -z-10" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(10,10,10,0.75)_100%)]" />
      {children}
    </div>
  );
}
