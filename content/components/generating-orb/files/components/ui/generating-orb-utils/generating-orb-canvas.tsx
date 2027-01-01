"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ORB_DEFAULTS, type GeneratingOrbProps } from "./types";
import { OrbText } from "./orb-text";

/** Same orb drawn on a 2D canvas: two coloured lights orbit inside a dark sphere. */
export function GeneratingOrbCanvas(props: GeneratingOrbProps) {
  const p = { ...ORB_DEFAULTS, ...props };
  const ref = React.useRef<HTMLCanvasElement>(null);
  const paused = p.playback === "pause";

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = p.size;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    const r = size / 2;
    let raf = 0;
    let t = 0;
    let last = performance.now();

    const blob = (x: number, y: number, radius: number, color: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, color);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    };

    const draw = (now: number) => {
      if (!paused) t += ((now - last) / 1000) * p.speed * 0.5;
      last = now;
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.beginPath();
      ctx.arc(r, r, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#0b0a12";
      ctx.fillRect(0, 0, size, size);
      ctx.globalCompositeOperation = "lighter";
      blob(r + Math.cos(t) * r * 0.75, r + Math.sin(t) * r * 0.75, r * 1.1, p.coreColor);
      blob(r + Math.cos(t + 2.1) * r * 0.8, r + Math.sin(t + 2.1) * r * 0.8, r * 0.9, p.haloColor);
      blob(r + Math.cos(-t * 0.7 + 4) * r * 0.85, r + Math.sin(-t * 0.7 + 4) * r * 0.85, r * 0.7, p.haloColorAlt + "aa");
      ctx.globalCompositeOperation = "source-over";
      const core = ctx.createRadialGradient(r * 0.9, r * 0.84, 0, r, r, r);
      core.addColorStop(0, "#0b0a12");
      core.addColorStop(Math.max(0.1, 0.5 - p.depth * 0.08), "#0b0a12dd");
      core.addColorStop(1, "transparent");
      ctx.fillStyle = core;
      ctx.fillRect(0, 0, size, size);
      const rim = ctx.createRadialGradient(r, r, r * 0.82, r, r, r);
      rim.addColorStop(0, "transparent");
      rim.addColorStop(1, p.highlightColor + "66");
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [p.size, p.speed, p.depth, p.coreColor, p.haloColor, p.haloColorAlt, p.highlightColor, paused]);

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", props.className)}
      style={{ width: p.size, height: p.size }}
    >
      <canvas ref={ref} aria-hidden className="absolute inset-0 rounded-full" style={{ width: p.size, height: p.size }} />
      {p.showText && (
        <OrbText
          text={p.text}
          fontSize={(p.size / 10) * p.textSize}
          tracking={p.tracking}
          color={p.textColor}
          duration={p.duration}
          stagger={p.stagger}
          pop={p.pop}
          restOpacity={p.restOpacity}
          paused={paused}
        />
      )}
    </div>
  );
}
