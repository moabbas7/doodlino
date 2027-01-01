"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface HalftonePalette {
  name: string;
  /** Background colour. */
  paper: string;
  /** Dot and text colour. */
  ink: string;
}

const PALETTES: HalftonePalette[] = [
  { name: "Oxblood", paper: "#9b1d1d", ink: "#f4e6d0" },
  { name: "Ink", paper: "#13203b", ink: "#ece3cf" },
  { name: "Ochre", paper: "#d9962a", ink: "#1d140a" },
];

// Ring opacity by distance from the planet's centre (in planet radii), with a Cassini-style gap.
function ringDensity(r: number) {
  let d = 0;
  if (r > 1.28 && r < 1.5) d = 0.3;
  else if (r >= 1.5 && r < 1.9) d = 0.95;
  else if (r >= 1.9 && r < 1.98) d = 0.06;
  else if (r >= 1.98 && r < 2.2) d = 0.68;
  return d * (0.86 + 0.14 * Math.sin(r * 57));
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * An editorial studio hero: a ringed planet rendered as a halftone dot screen with real
 * geometry (the ring passes in front of and behind the planet, and each shades the other).
 * The light follows the pointer and drifts on its own when left alone.
 */
export function HalftonePlanetHero({
  brand = "Ostrava",
  title = ["Ideas that", "hold their", "shape."],
  meta = "Strategy & design · Prague / Lisbon",
  description = "A strategy and design studio for companies with something real to say.",
  services = ["Brand strategy", "Identity systems", "Digital products"],
  aside = "Reason over noise.",
  palettes = PALETTES,
  step = 8,
  className,
}: {
  brand?: string;
  /** Headline, one entry per line. */
  title?: string[];
  meta?: string;
  description?: string;
  services?: string[];
  aside?: string;
  palettes?: HalftonePalette[];
  /** Spacing of the dot grid in pixels. */
  step?: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const section = useRef<HTMLElement>(null);
  const [pal, setPal] = useState(0);
  const p = palettes[pal];
  const ink = useRef(p.ink);
  const dirty = useRef(true);

  useEffect(() => {
    ink.current = p.ink;
    dirty.current = true;
  }, [p.ink]);

  useEffect(() => {
    const el = canvas.current;
    const host = section.current;
    if (!el || !host) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    const light = { x: 0.55, y: -0.55 };
    const goal = { x: 0.55, y: -0.55 };
    let lastMove = -1e9;
    let raf = 0;

    // Ring plane: tipped towards the viewer, then rolled so it rises to the right.
    const tip = 0.3;
    const roll = -0.36;
    const n = { x: -Math.sin(roll) * Math.cos(tip), y: Math.cos(roll) * Math.cos(tip), z: Math.sin(tip) };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      dirty.current = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const layout = () =>
      w < 768
        ? { cx: w * 0.5, cy: h * 0.5, R: Math.min(w * 0.2, h * 0.16) }
        : { cx: w * 0.64, cy: h * 0.5, R: Math.min(w * 0.15, h * 0.24) };

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const { cx, cy, R } = layout();
      goal.x = Math.max(-1.8, Math.min(1.8, (e.clientX - r.left - cx) / (R * 1.6)));
      goal.y = Math.max(-1.8, Math.min(1.8, (e.clientY - r.top - cy) / (R * 1.6)));
      lastMove = performance.now();
    };
    host.addEventListener("pointermove", onMove);

    const draw = () => {
      const { cx, cy, R } = layout();
      const len = Math.hypot(light.x, light.y, 0.8);
      const L = { x: light.x / len, y: light.y / len, z: 0.8 / len };
      const nL = n.x * L.x + n.y * L.y + n.z * L.z;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink.current;
      const reach = R * 2.3;
      const x0 = step / 2 + Math.max(0, Math.floor((cx - reach) / step)) * step;
      const y0 = step / 2 + Math.max(0, Math.floor((cy - reach) / step)) * step;
      ctx.beginPath();
      for (let y = y0; y < Math.min(h, cy + reach); y += step) {
        for (let x = x0; x < Math.min(w, cx + reach); x += step) {
          const dx = (x - cx) / R;
          const dy = (y - cy) / R;
          const d2 = dx * dx + dy * dy;
          const zs = d2 < 1 ? Math.sqrt(1 - d2) : -Infinity;

          // Where the view ray meets the ring plane.
          const zr = -(n.x * dx + n.y * dy) / n.z;
          const rr = Math.sqrt(d2 + zr * zr);
          const dens = ringDensity(rr);

          let b = 0;
          if (dens > 0.08 && zr > zs) {
            // Ring is in front: lit by how squarely the light hits the plane, unless the planet blocks it.
            b = dens * (0.3 + 0.7 * Math.abs(nL));
            const qL = dx * L.x + dy * L.y + zr * L.z;
            if (qL < 0 && rr * rr - qL * qL < 1) b *= 0.12;
          } else if (zs > -Infinity) {
            // Planet: lambert shading, latitude bands, limb darkening and the ring's shadow.
            const lam = Math.max(0, dx * L.x + dy * L.y + zs * L.z);
            const lat = dx * n.x + dy * n.y + zs * n.z;
            const band = 0.8 + 0.2 * Math.sin(lat * 11 + Math.sin(lat * 23) * 0.7);
            b = (0.04 + lam * 0.96) * band * (0.82 + 0.18 * zs);
            if (Math.abs(nL) > 1e-3) {
              const t = -(dx * n.x + dy * n.y + zs * n.z) / nL;
              if (t > 0) {
                const qx = dx + t * L.x;
                const qy = dy + t * L.y;
                const qz = zs + t * L.z;
                b *= 1 - 0.8 * ringDensity(Math.sqrt(qx * qx + qy * qy + qz * qz));
              }
            }
          }
          if (b < 0.03) continue;
          // Dot area tracks brightness, like a printed screen.
          const r = step * 0.56 * Math.sqrt(Math.min(1, b));
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!still && now - lastMove > 2500) {
        // Idle: the light drifts slowly round the planet.
        const t = now / 1000;
        goal.x = Math.cos(t * 0.22) * 0.95;
        goal.y = -0.45 + Math.sin(t * 0.22) * 0.4;
      }
      const k = still ? 1 : 0.06;
      const nx = light.x + (goal.x - light.x) * k;
      const ny = light.y + (goal.y - light.y) * k;
      if (Math.abs(nx - light.x) + Math.abs(ny - light.y) > 0.0004) {
        light.x = nx;
        light.y = ny;
        dirty.current = true;
      }
      if (dirty.current) {
        dirty.current = false;
        draw();
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
    };
  }, [step]);

  return (
    <section
      ref={section}
      className={cn("relative flex h-svh min-h-[640px] w-full flex-col overflow-hidden transition-colors duration-700", className)}
      style={{ background: p.paper, color: p.ink }}
    >
      <style>{`
        @keyframes hp-rise { from { opacity: 0; transform: translateY(.3em) } to { opacity: 1; transform: none } }
        .hp-rise { animation: hp-rise .9s cubic-bezier(.2,.8,.2,1) both }
        @media (prefers-reduced-motion: reduce) { .hp-rise { animation: none } }
      `}</style>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-multiply" style={{ backgroundImage: GRAIN }} />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="font-serif text-2xl italic">{brand}</span>
        <nav className="hidden gap-8 text-sm md:flex">
          {["Work", "Studio", "Thinking", "Contact"].map((l) => (
            <a key={l} href="#" className="opacity-75 transition-opacity hover:opacity-100">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full border px-4 py-1.5 text-sm transition-colors" style={{ borderColor: `color-mix(in oklab, ${p.ink} 50%, transparent)` }}>
          Start a project
        </a>
      </header>

      <div className="relative z-10 px-6 pt-4 md:px-10 md:pt-8">
        <p className="hp-rise text-xs tracking-[0.2em] uppercase opacity-70">{meta}</p>
        <h1 className="mt-4 font-serif text-[clamp(3rem,6.6vw,6.6rem)] leading-[0.92] tracking-[-0.025em]">
          {title.map((line, i) => (
            <span key={line} className={cn("hp-rise block", i === title.length - 1 && "italic")} style={{ animationDelay: `${120 + i * 110}ms` }}>
              {line}
            </span>
          ))}
        </h1>
      </div>

      <div className="relative z-10 mt-auto grid gap-6 px-6 pb-8 md:grid-cols-[1fr_auto_1fr] md:items-end md:px-10 md:pb-10">
        <div className="max-w-xs">
          <p className="text-sm leading-relaxed opacity-85">{description}</p>
          <a href="#" className="group mt-4 inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">
            See selected work <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
        <ul className="hidden gap-6 text-xs tracking-wide uppercase opacity-70 lg:flex">
          {services.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="flex items-end justify-between gap-6 md:flex-col md:items-end">
          <p className="font-serif text-3xl whitespace-nowrap italic md:text-4xl xl:text-5xl">{aside}</p>
          <div role="radiogroup" aria-label="Colour" className="flex items-center gap-2">
            {palettes.map((x, i) => (
              <button
                key={x.name}
                type="button"
                role="radio"
                aria-checked={i === pal}
                aria-label={x.name}
                title={x.name}
                onClick={() => setPal(i)}
                className={cn("size-5 rounded-full border transition-transform", i === pal ? "scale-110" : "opacity-70 hover:opacity-100")}
                style={{ background: x.paper, borderColor: p.ink, boxShadow: i === pal ? `0 0 0 2px ${p.paper}, 0 0 0 3px ${p.ink}` : undefined }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HalftonePlanetHero;
