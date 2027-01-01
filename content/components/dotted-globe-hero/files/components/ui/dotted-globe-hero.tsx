"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type V3 = [number, number, number];

function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Smooth 3D value noise, used to carve abstract continents out of the sphere. */
function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const f = (t: number) => t * t * (3 - 2 * t);
  const u = f(x - xi);
  const v = f(y - yi);
  const w = f(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  );
}

function buildGlobe(count: number) {
  const land: V3[] = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    const p: V3 = [Math.cos(a) * r, y, Math.sin(a) * r];
    const n = noise(p[0] * 2.2 + 5, p[1] * 2.2 + 1, p[2] * 2.2 + 3) * 0.7 + noise(p[0] * 5 + 9, p[1] * 5, p[2] * 5) * 0.3;
    if (n > 0.5 && Math.abs(y) < 0.92) land.push(p);
  }
  return land;
}

function slerp(a: V3, b: V3, t: number): V3 {
  const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const th = Math.acos(d);
  if (th < 1e-4) return a;
  const s = Math.sin(th);
  const k1 = Math.sin((1 - t) * th) / s;
  const k2 = Math.sin(t * th) / s;
  const lift = 1 + Math.sin(Math.PI * t) * 0.22 * th;
  return [(a[0] * k1 + b[0] * k2) * lift, (a[1] * k1 + b[1] * k2) * lift, (a[2] * k1 + b[2] * k2) * lift];
}

/** An infrastructure hero with a draggable dotted globe and data arcs between regions. */
export function DottedGlobeHero({
  brand = "Meridian",
  badge = "Edge network · 42 regions",
  title = "Ship once. Run everywhere.",
  description = "Deploy your app to every continent in one command. Requests are served from the region closest to each user.",
  stats = [
    { value: "42", label: "regions" },
    { value: "18 ms", label: "median latency" },
    { value: "99.99%", label: "uptime" },
  ],
  color = "#7dd3fc",
  className,
}: {
  brand?: string;
  badge?: string;
  title?: string;
  description?: string;
  stats?: { value: string; label: string }[];
  /** Dot and arc colour. */
  color?: string;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const land = buildGlobe(9000);
    const hubs = Array.from({ length: 14 }, (_, i) => land[Math.floor(hash(i, 3, 7) * land.length)]);
    const arcs = Array.from({ length: 10 }, (_, i) => ({ a: hubs[i % hubs.length], b: hubs[(i * 5 + 3) % hubs.length], o: i / 10 }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rot = 0.6;
    let tilt = 0.35;
    let vel = still ? 0 : 0.0025;
    let drag: { x: number; y: number } | null = null;
    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = w * dpr;
      el.height = h * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el.parentElement ?? el);
    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      rot += dx * 0.006;
      tilt = Math.max(-0.8, Math.min(0.8, tilt + (e.clientY - drag.y) * 0.004));
      vel = dx * 0.0008;
      drag = { x: e.clientX, y: e.clientY };
    };
    const up = () => (drag = null);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    const project = (p: V3, R: number, cx: number, cy: number) => {
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const x = p[0] * cr - p[2] * sr;
      const z = p[0] * sr + p[2] * cr;
      const y = p[1] * ct - z * st;
      const z2 = p[1] * st + z * ct;
      return { x: cx + x * R, y: cy - y * R, z: z2 };
    };

    let raf = 0;
    let t = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      t += 0.005;
      if (!drag) {
        rot += vel;
        if (!still) vel += (0.0025 - vel) * 0.02;
      }
      const R = Math.min(w, h) * 0.42;
      const cx = w / 2;
      const cy = h / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.25);
      glow.addColorStop(0, "rgba(125,211,252,0.10)");
      glow.addColorStop(1, "rgba(125,211,252,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (const p of land) {
        const q = project(p, R, cx, cy);
        if (q.z < -0.05) continue; // back of the globe faces away from us
        ctx.globalAlpha = 0.25 + q.z * 0.75;
        ctx.fillRect(q.x, q.y, 1.6, 1.6);
      }
      ctx.lineWidth = 1.4;
      for (const arc of arcs) {
        const phase = (t * 0.6 + arc.o) % 1;
        const head = Math.min(1, phase * 1.6);
        const tail = Math.max(0, phase * 1.6 - 0.6);
        ctx.beginPath();
        let started = false;
        for (let s = tail; s <= head; s += 0.02) {
          const q = project(slerp(arc.a, arc.b, s), R, cx, cy);
          if (q.z < -0.1) {
            started = false;
            continue;
          }
          if (!started) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
          started = true;
        }
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = color;
        ctx.stroke();
        const tip = project(slerp(arc.a, arc.b, head), R, cx, cy);
        if (tip.z > -0.1 && head < 1) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = color;
        }
      }
      ctx.globalAlpha = 1;
      for (const hub of hubs) {
        const q = project(hub, R, cx, cy);
        if (q.z < 0) continue;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
      }
    };
    frame();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [color]);

  return (
    <section className={cn("relative flex h-svh min-h-[660px] w-full flex-col overflow-hidden bg-[#03060d] text-white", className)}>
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="flex items-center gap-2 font-semibold">
          <span className="size-2.5 rounded-full" style={{ background: color, boxShadow: `0 0 12px ${color}` }} />
          {brand}
        </span>
        <nav className="hidden gap-8 text-sm text-white/55 md:flex">
          {["Platform", "Network", "Docs", "Pricing"].map((l) => (
            <a key={l} href="#" className="hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-black">
          Deploy now
        </a>
      </header>
      <div className="relative grid flex-1 items-center md:grid-cols-[1fr_1.1fr]">
        <div className="relative z-10 order-2 px-6 pb-10 md:order-1 md:px-10 md:pb-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-white/70">
            <span className="size-1.5 animate-pulse rounded-full" style={{ background: color }} /> {badge}
          </span>
          <h1 className="mt-6 text-[clamp(2.75rem,6vw,5.25rem)] leading-[0.98] font-semibold tracking-[-0.035em]">{title}</h1>
          <p className="mt-5 max-w-md text-lg text-white/55">{description}</p>
          <a href="#" className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-black">
            Start deploying <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-2xl font-semibold tabular-nums">{s.value}</dd>
                <dd className="text-xs text-white/45">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative order-1 h-[46vh] w-full md:order-2 md:h-full md:min-h-[420px] md:self-stretch">
          <canvas
            ref={canvas}
            role="img"
            aria-label="A rotating globe showing traffic between regions. Drag to spin it."
            className="absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing"
          />
        </div>
      </div>
    </section>
  );
}

export default DottedGlobeHero;
