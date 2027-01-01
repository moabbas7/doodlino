"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TunnelPanel {
  src: string;
  title: string;
  place: string;
}

const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=75`;

const PANELS: TunnelPanel[] = [
  { src: u("1765776035390-e9f3d5080cb3"), title: "Soft Curve", place: "Lisbon" },
  { src: u("1763046289892-857b83dc070f"), title: "White Stair", place: "Valencia" },
  { src: u("1785997258233-8feb3adf7340"), title: "Light Study", place: "Porto" },
  { src: u("1496865534669-25ec2a3a0fd3"), title: "Facade No. 4", place: "Seville" },
  { src: u("1548248823-ce16a73b6d49"), title: "Blue Arc", place: "Athens" },
  { src: u("1758801305015-d5d1bb9be1d2"), title: "Timber Steps", place: "Kyoto" },
  { src: u("1622396481322-3b83d186701b"), title: "Noon Block", place: "Marrakesh" },
  { src: u("1769008301504-0236118f86cd"), title: "Corner", place: "Milan" },
  { src: u("1522404419647-18cb51cc5c7a"), title: "Teal Hour", place: "Mexico City" },
  { src: u("1601993957728-1e56ab70c5a8"), title: "Ascent", place: "Santorini" },
  { src: u("1549791084-5f78368b208b"), title: "Plane & Sky", place: "Copenhagen" },
];

const FAR = 3000;
const NEAR = 620;

/**
 * A fly-through gallery hero: photographs hang in a 3D tunnel and drift towards the
 * viewer. Scrolling speeds the journey up, the pointer steers the camera, and the
 * caption follows whichever frame is passing by.
 */
export function PerspectiveTunnelHero({
  brand = "Plinth",
  eyebrow = "Selected work · 2019 — 2026",
  title = "Architecture you can walk into.",
  description = "A studio for quiet buildings with a lot of light. Scroll to travel through the archive.",
  panels = PANELS,
  speed = 1,
  className,
}: {
  brand?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  panels?: TunnelPanel[];
  /** Multiplier for the drift speed. */
  speed?: number;
  className?: string;
}) {
  const host = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const fogs = useRef<(HTMLDivElement | null)[]>([]);
  const caption = useRef<HTMLSpanElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current;
    const sc = scene.current;
    if (!el || !sc) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = panels.length;
    const span = FAR + NEAR;
    const gap = span / n;
    let rx = 0;
    let ry = 0;
    const size = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      rx = w < 640 ? w * 0.4 : w * 0.34;
      ry = h * 0.3;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);

    const cam = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      cam.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      cam.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    let vel = 0;
    const onWheel = (e: WheelEvent) => {
      vel = Math.max(-6, Math.min(6, vel + e.deltaY * 0.004));
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("wheel", onWheel, { passive: true });

    let offset = gap * 0.5;
    let last = performance.now();
    let shown = -1;
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      vel *= 0.94;
      if (!still) offset += (0.11 * speed + vel) * dt;
      cam.x += (cam.tx - cam.x) * 0.05;
      cam.y += (cam.ty - cam.y) * 0.05;
      sc.style.transform = `rotateX(${cam.y * -4}deg) rotateY(${cam.x * 6}deg)`;

      let nearest = 0;
      let nearestZ = -Infinity;
      for (let i = 0; i < n; i++) {
        const node = items.current[i];
        if (!node) continue;
        const z = ((((i * gap + offset) % span) + span) % span) - FAR;
        const a = i * 2.399963 + 0.6;
        node.style.transform = `translate3d(${Math.cos(a) * rx}px, ${Math.sin(a) * ry}px, ${z}px) rotateZ(${(i % 2 ? -1 : 1) * (2 + (i % 4))}deg)`;
        node.style.opacity = String(Math.max(0, Math.min(1, (z + FAR) / 500, (NEAR - z) / 380)));
        const fog = fogs.current[i];
        if (fog) fog.style.opacity = String(Math.min(0.7, Math.max(0, -z / FAR) * 0.8));
        if (z < 260 && z > nearestZ) {
          nearestZ = z;
          nearest = i;
        }
      }
      if (nearest !== shown) {
        shown = nearest;
        if (caption.current) caption.current.textContent = `${panels[nearest].title} — ${panels[nearest].place}`;
        if (counter.current) counter.current.textContent = `${String(nearest + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("wheel", onWheel);
    };
  }, [panels, speed]);

  return (
    <section ref={host} className={cn("relative h-svh min-h-[640px] w-full overflow-hidden bg-[#0b0b0c] text-white [perspective:800px]", className)}>
      <div ref={scene} className="absolute inset-0 [transform-style:preserve-3d]">
        {panels.map((p, i) => (
          <div
            key={p.src}
            ref={(node) => {
              items.current[i] = node;
            }}
            className="absolute top-1/2 left-1/2 -mt-[calc(clamp(150px,17vw,250px)*2/3)] -ml-[calc(clamp(150px,17vw,250px)/2)] w-[clamp(150px,17vw,250px)] opacity-0 will-change-transform"
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-[6px] bg-neutral-800 shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={`${p.title}, ${p.place}`} draggable={false} className="size-full object-cover" />
              <div
                ref={(node) => {
                  fogs.current[i] = node;
                }}
                className="absolute inset-0 bg-[#0b0b0c]"
              />
            </div>
            <p className="mt-2 flex justify-between text-[10px] tracking-[0.12em] text-white/60 uppercase">
              <span>{p.title}</span>
              <span>{String(i + 1).padStart(2, "0")}</span>
            </p>
          </div>
        ))}
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(38%_34%_at_50%_50%,rgba(11,11,12,.82),transparent_100%)]" />

      <header className="relative z-20 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="text-lg font-semibold tracking-tight">{brand}</span>
        <nav className="hidden gap-8 text-sm text-white/70 md:flex">
          {["Projects", "Studio", "Journal", "Contact"].map((l) => (
            <a key={l} href="#" className="transition-colors hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-black">
          Enquire
        </a>
      </header>

      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-[11px] tracking-[0.25em] text-white/60 uppercase">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance">{title}</h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/70">{description}</p>
        <a href="#" className="pointer-events-auto mt-7 inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm backdrop-blur transition-colors hover:bg-white hover:text-black">
          View all projects <ArrowRight className="size-4" />
        </a>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 px-6 pb-6 text-xs text-white/60 md:px-10 md:pb-8">
        <span ref={caption} className="truncate" aria-live="polite" />
        <span className="hidden sm:inline">Scroll to travel</span>
        <span ref={counter} className="font-mono tabular-nums" />
      </div>
    </section>
  );
}

export default PerspectiveTunnelHero;
