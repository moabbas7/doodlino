"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TrailProject {
  title: string;
  year: string;
  /** Cover photo. */
  image?: string;
  /** Any CSS background, used when there is no image. */
  background?: string;
}

interface Tile {
  id: number;
  x: number;
  y: number;
  project: number;
  rot: number;
  life: number;
}

/** A portfolio hero where project cards spill out behind the cursor as it moves. */
export function CursorTrailHero({
  name = "Ines Laurent",
  role = "Independent designer & art director",
  location = "Lisbon",
  status = "Available from March",
  projects,
  spacing = 90,
  className,
}: {
  name?: string;
  role?: string;
  location?: string;
  status?: string;
  projects: TrailProject[];
  /** Pointer distance in pixels between new cards. */
  spacing?: number;
  className?: string;
}) {
  const [tiles, setTiles] = useState<Tile[]>([]);
  const last = useRef({ x: -999, y: -999 });
  const seq = useRef(0);

  const section = useRef<HTMLElement>(null);

  function spawn(x: number, y: number, life = 1400) {
    const id = seq.current++;
    const tile = { id, x, y, project: id % projects.length, rot: ((id * 37) % 24) - 12, life };
    setTiles((t) => [...t.slice(-9), tile]);
    window.setTimeout(() => setTiles((t) => t.filter((k) => k.id !== id)), life);
  }

  // Warm the cache so cards never flash in empty.
  useEffect(() => {
    projects.forEach((p) => {
      if (p.image) new window.Image().src = p.image;
    });
  }, [projects]);

  // A short trail plays on load, so touch screens see the idea too.
  useEffect(() => {
    const el = section.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers = Array.from({ length: 6 }, (_, i) =>
      window.setTimeout(() => {
        const t = i / 5;
        spawn(el.clientWidth * (0.25 + t * 0.55), el.clientHeight * (0.42 - Math.sin(t * Math.PI) * 0.16), 3400);
      }, 300 + i * 150),
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      ref={section}
      onPointerMove={(e) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        if (Math.hypot(x - last.current.x, y - last.current.y) < spacing) return;
        last.current = { x, y };
        spawn(x, y);
      }}
      className={cn("relative flex h-svh min-h-[600px] w-full cursor-crosshair flex-col overflow-hidden bg-[#f4f2ee] text-[#151515]", className)}
    >
      <style>{`
        @keyframes ct-in { from { opacity: 0; transform: translate(-50%,-50%) scale(.4) rotate(var(--r)) } 18% { opacity: 1; transform: translate(-50%,-50%) scale(1) rotate(var(--r)) } 70% { opacity: 1 } to { opacity: 0; transform: translate(-50%,-50%) scale(.85) rotate(var(--r)) } }
      `}</style>

      <div aria-hidden className="pointer-events-none absolute inset-0">
        {tiles.map((t) => {
          const p = projects[t.project];
          return (
            <figure
              key={t.id}
              className="absolute w-[clamp(140px,16vw,220px)] overflow-hidden rounded-xl shadow-xl"
              style={{ left: t.x, top: t.y, ["--r" as string]: `${t.rot}deg`, animation: `ct-in ${t.life}ms cubic-bezier(.2,.8,.2,1) both` }}
            >
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" className="aspect-[4/5] w-full object-cover" />
              ) : (
                <div className="aspect-[4/5]" style={{ background: p.background }} />
              )}
              <figcaption className="flex justify-between bg-white px-3 py-2 text-[11px] font-medium">
                <span>{p.title}</span>
                <span className="text-black/40">{p.year}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <header className="relative z-10 flex items-center justify-between px-6 py-5 text-sm md:px-10">
        <span className="font-semibold">{name.split(" ")[0]}®</span>
        <nav className="flex gap-6">
          {["Work", "About", "Contact"].map((l) => (
            <a key={l} href="#" className="hover:underline">
              {l}
            </a>
          ))}
        </nav>
      </header>

      <div className="relative z-10 mt-auto px-6 pb-8 md:px-10 md:pb-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 text-sm">
          <p className="max-w-xs">
            {role}, based in {location}. Brand systems, editorial and interfaces for people who care.
          </p>
          <p className="flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="size-2 rounded-full bg-emerald-500" />
            </span>
            {status}
          </p>
          <a href="#" className="group inline-flex items-center gap-1.5 rounded-full bg-[#151515] px-4 py-2 text-white">
            Say hello <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
        <h1 aria-label={name} className="flex flex-wrap text-[clamp(3.5rem,13.5vw,13rem)] leading-[0.8] font-semibold tracking-[-0.06em]">
          {name.split("").map((ch, i) => (
            <span key={i} aria-hidden className="inline-block transition-transform duration-300 ease-out hover:-translate-y-[0.12em] hover:text-[#ff4d00]">
              {ch === " " ? "\u00a0" : ch}
            </span>
          ))}
        </h1>
      </div>
    </section>
  );
}

export default CursorTrailHero;
