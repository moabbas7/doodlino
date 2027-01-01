"use client";

import { useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CarFinish {
  name: string;
  /** Swatch colour shown on the picker. */
  swatch: string;
  /** CSS filter that recolours the photo, e.g. "hue-rotate(200deg)". */
  filter: string;
}

export interface CarSpec {
  value: string;
  unit: string;
  label: string;
}

const FINISHES: CarFinish[] = [
  { name: "Crimson", swatch: "#8b1a22", filter: "none" },
  { name: "Abyss Blue", swatch: "#1e3a6b", filter: "hue-rotate(205deg) saturate(1.15)" },
  { name: "Graphite", swatch: "#3a3c41", filter: "saturate(0) brightness(1.08)" },
];

const SPECS: CarSpec[] = [
  { value: "3.9", unit: "s", label: "0–100 km/h" },
  { value: "612", unit: "km", label: "Range, WLTP" },
  { value: "480", unit: "kW", label: "Peak output" },
];

/**
 * An automotive launch hero: the studio lights flicker on over a full-bleed car photo,
 * with a spec strip and a finish picker that recolours the car.
 */
export function CarRevealHero({
  brand = "Halden",
  eyebrow = "G7 Grand Tourer · Model year 2027",
  title = ["Quiet", "power."],
  body = "A long-range electric grand tourer, tuned in-house for roads that never quite straighten out.",
  image = "https://images.unsplash.com/photo-1712214910040-1f7f5925b16a?auto=format&fit=crop&w=2400&q=80",
  finishes = FINISHES,
  specs = SPECS,
  onConfigure,
  className,
}: {
  brand?: string;
  eyebrow?: string;
  /** Two lines; the first is dimmed. */
  title?: [string, string];
  body?: string;
  image?: string;
  finishes?: CarFinish[];
  specs?: CarSpec[];
  onConfigure?: (finish: string) => void;
  className?: string;
}) {
  const [finish, setFinish] = useState(0);
  const f = finishes[finish];

  return (
    <section className={cn("relative flex h-svh min-h-[640px] w-full flex-col overflow-hidden bg-[#09090a] text-white", className)}>
      <style>{`
        @keyframes cr-lights { 0% { filter: brightness(0) } 6% { filter: brightness(.55) } 9% { filter: brightness(.08) } 13% { filter: brightness(.8) } 16% { filter: brightness(.25) } 34%,100% { filter: brightness(1) } }
        @keyframes cr-rise { from { opacity: 0; transform: translateY(24px) } to { opacity: 1; transform: none } }
        .cr-lights { animation: cr-lights 2.6s ease-out both }
        .cr-rise { animation: cr-rise .9s cubic-bezier(.2,.8,.2,1) both }
        @media (prefers-reduced-motion: reduce) { .cr-lights, .cr-rise { animation: none } }
      `}</style>

      <div aria-hidden className="cr-lights absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt=""
          className="size-full object-cover object-[64%_70%] transition-[filter] duration-700 md:object-[72%_center]"
          style={{ filter: f.filter }}
        />
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(9,9,10,.85),transparent_55%)] md:bg-[linear-gradient(90deg,rgba(9,9,10,.88)_0%,rgba(9,9,10,.45)_42%,transparent_68%)]" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(9,9,10,.9),transparent_25%)] md:bg-[linear-gradient(to_top,rgba(9,9,10,.9),transparent_45%)]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="text-sm font-semibold tracking-[0.45em] uppercase">{brand}</span>
        <nav className="hidden gap-8 text-sm text-white/65 md:flex">
          {["Models", "Configure", "Charging", "Ownership"].map((l) => (
            <a key={l} href="#" className="transition-colors hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm backdrop-blur-md transition-colors hover:bg-white/20">
          Book a drive
        </a>
      </header>

      <div className="relative z-10 flex flex-1 flex-col justify-start px-6 pt-6 md:justify-center md:px-10 md:pt-0">
        <p className="cr-rise text-sm text-white/60" style={{ animationDelay: "900ms" }}>
          {eyebrow}
        </p>
        <h1 className="mt-4 text-[clamp(3.2rem,9vw,8rem)] leading-[0.88] font-light tracking-[-0.045em]">
          <span className="cr-rise block text-white/45" style={{ animationDelay: "1000ms" }}>
            {title[0]}
          </span>
          <span className="cr-rise block" style={{ animationDelay: "1120ms" }}>
            {title[1]}
          </span>
        </h1>
        <p className="cr-rise mt-6 max-w-sm text-base leading-relaxed text-white/70" style={{ animationDelay: "1240ms" }}>
          {body}
        </p>
        <div className="cr-rise mt-8 flex flex-wrap items-center gap-5" style={{ animationDelay: "1360ms" }}>
          <button
            type="button"
            onClick={() => onConfigure?.(f.name)}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-black transition-transform active:scale-[0.98]"
          >
            Configure yours <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <a href="#" className="inline-flex items-center gap-2.5 text-sm text-white/80 hover:text-white">
            <span className="flex size-9 items-center justify-center rounded-full border border-white/30">
              <Play className="size-3.5 fill-current" />
            </span>
            Watch the film
          </a>
        </div>
      </div>

      <div className="relative z-10 flex flex-col gap-6 px-6 pb-8 md:flex-row md:items-end md:justify-between md:px-10 md:pb-10">
        <dl className="grid grid-cols-3 divide-x divide-white/15 md:flex">
          {specs.map((s) => (
            <div key={s.label} className="px-4 first:pl-0 md:px-8">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-2xl font-light tabular-nums md:text-4xl">
                {s.value}
                <span className="ml-1 text-sm text-white/50">{s.unit}</span>
              </dd>
              <dd className="mt-1 text-xs text-white/50">{s.label}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center gap-4">
          <p className="text-sm text-white/60">
            Finish <span className="text-white">{f.name}</span>
          </p>
          <div role="radiogroup" aria-label="Finish" className="flex gap-2">
            {finishes.map((x, i) => (
              <button
                key={x.name}
                type="button"
                role="radio"
                aria-checked={i === finish}
                aria-label={x.name}
                onClick={() => setFinish(i)}
                className={cn(
                  "size-7 rounded-full border border-white/25 ring-offset-2 ring-offset-[#09090a] transition",
                  i === finish ? "ring-2 ring-white" : "hover:scale-110",
                )}
                style={{ background: x.swatch }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CarRevealHero;
