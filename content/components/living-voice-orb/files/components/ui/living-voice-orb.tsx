"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type VoiceState = "idle" | "listening" | "thinking" | "speaking";

export interface LivingVoiceOrbProps {
  state?: VoiceState;
  /** Loudness from 0 to 1, or a function that is asked on every frame. Left out, a voice is imitated. */
  level?: number | (() => number);
  /** Three hex colours: the body, the light in it, and the edge. */
  colors?: [string, string, string];
  size?: number;
  className?: string;
}

const SAY: Record<VoiceState, string> = { idle: "Ready", listening: "Listening", thinking: "Thinking", speaking: "Speaking" };
/** For each state: how fast it flows, how far the skin moves, how large it is, how many folds it has. */
const FEEL: Record<VoiceState, [number, number, number, number]> = {
  idle: [0.35, 0.035, 0.66, 3],
  listening: [0.9, 0.085, 0.69, 4],
  thinking: [1.7, 0.055, 0.56, 6],
  speaking: [1.2, 0.115, 0.67, 5],
};

/**
 * The voice of an assistant as a drop of warm glass. Its skin ripples with the sound, it draws
 * itself together to think, and it breathes while it waits.
 */
export default function LivingVoiceOrb({ state = "idle", level, colors = ["#e2502b", "#ffc46b", "#7a1230"], size = 260, className }: LivingVoiceOrbProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ state, level });
  const reduce = useReducedMotion();
  const paint = colors.join();

  useEffect(() => {
    live.current = { state, level };
  }, [state, level]);

  useEffect(() => {
    const cv = canvas.current, ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const [body, light, rim] = paint.split(",");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = cv.height = size * dpr;
    ctx.setTransform((size * dpr) / 200, 0, 0, (size * dpr) / 200, 0, 0);
    const feel = [...FEEL.idle];
    let loud = 0, t = 0, last = 0, frame = 0, seen = true;

    const skin = (grow: number, shift: number, amount: number) => {
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const f = feel[3];
        // Folds blend between whole numbers, so the outline always closes.
        const wave = (n: number) => Math.sin(a * n + t * 1.3 + shift) * 0.6 + Math.sin(a * (n - 1) - t * 1.9 + shift * 2) * 0.4;
        const k = f - Math.floor(f);
        const r = 100 * feel[2] * grow * (1 + (wave(Math.floor(f)) * (1 - k) + wave(Math.floor(f) + 1) * k) * amount);
        const x = 100 + Math.cos(a) * r, y = 100 + Math.sin(a) * r;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
    };
    const glow = (x: number, y: number, r: number, colour: string, alpha: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colour + alpha);
      g.addColorStop(1, colour + "00");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 200, 200);
    };
    const draw = (now: number) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      const { state: s, level: l } = live.current;
      const talk = s === "listening" || s === "speaking";
      // Syllables: a quick beat inside a slower one.
      const fake = talk ? Math.max(0, Math.sin(now * 0.011) * 0.5 + 0.5) * (0.45 + 0.55 * Math.abs(Math.sin(now * 0.0023))) : 0;
      const goal = typeof l === "function" ? l() : (l ?? fake);
      const ease = reduce ? 1 : 1 - Math.exp(-dt * 7);
      loud += ((reduce ? 0.4 : goal) - loud) * (reduce ? 1 : 1 - Math.exp(-dt * 16));
      FEEL[s].forEach((v, i) => (feel[i] += (v - feel[i]) * ease));
      t += dt * feel[0] * (reduce ? 0 : 2.2);
      const move = feel[1] * (0.35 + loud);

      ctx.clearRect(0, 0, 200, 200);
      ctx.globalAlpha = 0.16 + loud * 0.12;
      ctx.fillStyle = body;
      skin(1.11 + loud * 0.09, 2.1, move * 1.3);
      ctx.fill();
      ctx.globalAlpha = 1;
      skin(1, 0, move);
      ctx.save();
      ctx.clip();
      ctx.fillStyle = body;
      ctx.fillRect(0, 0, 200, 200);
      glow(100 + Math.cos(t * 0.7) * 46, 142 + Math.sin(t * 0.9) * 22, 92, rim, "ee");
      glow(100 + Math.cos(t * 1.1 + 2) * 40, 82 + Math.sin(t * 0.8 + 1) * 30, 74 + loud * 22, light, "f2");
      glow(100 + Math.cos(-t * 0.9 + 4) * 52, 104 + Math.sin(t * 1.2 + 3) * 40, 52, light, "88");
      // Darker towards the edge, with one highlight: that is what makes it round.
      const round = ctx.createRadialGradient(88, 76, 20, 100, 100, 100 * feel[2] * 1.08);
      round.addColorStop(0.55, rim + "00");
      round.addColorStop(1, rim + "b0");
      ctx.fillStyle = round;
      ctx.fillRect(0, 0, 200, 200);
      ctx.restore();
      ctx.save();
      ctx.translate(74, 100 - 60 * feel[2]);
      ctx.rotate(-0.5);
      ctx.scale(1, 0.46);
      const shine = ctx.createRadialGradient(0, 0, 0, 0, 0, 20);
      shine.addColorStop(0, "rgb(255 255 255 / 0.75)");
      shine.addColorStop(1, "rgb(255 255 255 / 0)");
      ctx.fillStyle = shine;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, 7);
      ctx.fill();
      ctx.restore();
    };
    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (seen && !document.hidden) frame = requestAnimationFrame(loop);
    };
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      start();
    });
    view.observe(cv);
    document.addEventListener("visibilitychange", start);
    return () => {
      cancelAnimationFrame(frame);
      view.disconnect();
      document.removeEventListener("visibilitychange", start);
    };
  }, [paint, size, reduce]);

  return <canvas ref={canvas} role="img" aria-label={SAY[state]} style={{ width: size, height: size }} className={cn("max-w-full", className)} />;
}
