"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Flavor {
  name: string;
  /** Short word printed huge behind the can. */
  word: string;
  note: string;
  price: number;
  /** Page background. */
  bg: string;
  /** Can body colours: dark edge, main, highlight. */
  can: [string, string, string];
  /** Colour of the floating fruit slices. */
  fruit: string;
}

const SLICES = [
  { x: "12%", y: "18%", s: 86, d: 0 },
  { x: "78%", y: "14%", s: 64, d: 0.6 },
  { x: "84%", y: "62%", s: 96, d: 1.1 },
  { x: "8%", y: "70%", s: 58, d: 1.6 },
  { x: "64%", y: "82%", s: 44, d: 0.3 },
  { x: "30%", y: "6%", s: 38, d: 0.9 },
];

export function FlavorSwitcherHero({
  brand = "Fizzwell",
  flavors,
  currency = "$",
  onAdd,
  className,
}: {
  brand?: string;
  flavors: Flavor[];
  currency?: string;
  onAdd?: (flavor: Flavor) => void;
  className?: string;
}) {
  const [i, setI] = useState(0);
  const f = flavors[i];
  const go = (d: number) => setI((v) => (v + d + flavors.length) % flavors.length);

  return (
    <section
      className={cn("relative flex h-svh min-h-[640px] w-full flex-col overflow-hidden text-white transition-colors duration-700", className)}
      style={{ background: f.bg }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <style>{`
        @keyframes fz-can { from { opacity: 0; transform: translateY(60px) rotate(-14deg) scale(.9) } to { opacity: 1; transform: none } }
        @keyframes fz-float { 0%,100% { transform: translateY(0) rotate(0) } 50% { transform: translateY(-16px) rotate(18deg) } }
        @keyframes fz-pop { from { opacity: 0; transform: scale(.3) rotate(-90deg) } to { opacity: 1; transform: none } }
        @keyframes fz-word { from { opacity: 0; letter-spacing: .3em } to { opacity: 1 } }
        @keyframes fz-up { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: reduce) { .fz-a, .fz-a * { animation: none !important } }
      `}</style>

      <header className="relative z-20 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="text-xl font-black tracking-tight italic">{brand}</span>
        <nav className="hidden gap-7 text-sm font-medium text-white/80 md:flex">
          {["Flavours", "Bundles", "Our story", "Find us"].map((l) => (
            <a key={l} href="#" className="hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <button type="button" aria-label="Cart" className="inline-flex size-10 items-center justify-center rounded-full bg-white/20 backdrop-blur hover:bg-white/30">
          <ShoppingBag className="size-4" />
        </button>
      </header>

      <p
        key={`w${i}`}
        aria-hidden
        className="fz-a pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[24vw] leading-none font-black tracking-tighter text-transparent uppercase select-none [-webkit-text-stroke:2px_rgba(255,255,255,.35)]"
        style={{ animation: "fz-word .8s ease-out both" }}
      >
        {f.word}
      </p>

      {/* floating fruit slices */}
      <div key={`s${i}`} aria-hidden className="fz-a pointer-events-none absolute inset-0">
        {SLICES.map((s, k) => (
          <span key={k} className="absolute" style={{ left: s.x, top: s.y, animation: `fz-pop .7s cubic-bezier(.3,1.5,.5,1) ${0.15 + k * 0.06}s both` }}>
            <span
              className="block rounded-full shadow-lg"
              style={{
                width: s.s,
                height: s.s,
                animation: `fz-float ${4 + s.d}s ease-in-out ${s.d}s infinite`,
                background: `radial-gradient(circle, transparent 0 8%, ${f.fruit} 9% 78%, rgba(255,255,255,.85) 79% 86%, ${f.can[0]} 87%), repeating-conic-gradient(${f.fruit} 0 26deg, rgba(255,255,255,.7) 26deg 30deg)`,
                backgroundBlendMode: "multiply",
              }}
            />
          </span>
        ))}
      </div>

      <div className="relative z-10 grid flex-1 items-center gap-6 px-6 md:grid-cols-[1fr_auto_1fr] md:px-10">
        <div key={`t${i}`} className="fz-a order-2 max-w-sm md:order-1">
          <p className="font-mono text-sm text-white/70" style={{ animation: "fz-up .5s ease-out both" }}>
            No. {String(i + 1).padStart(2, "0")} / {String(flavors.length).padStart(2, "0")}
          </p>
          <h1 className="mt-2 text-5xl leading-none font-black tracking-tight md:text-6xl" style={{ animation: "fz-up .5s ease-out .08s both" }}>
            {f.name}
          </h1>
          <p className="mt-4 text-lg text-white/85" style={{ animation: "fz-up .5s ease-out .16s both" }}>
            {f.note}
          </p>
          <div className="mt-7 flex items-center gap-4" style={{ animation: "fz-up .5s ease-out .24s both" }}>
            <span className="text-4xl font-black tabular-nums">
              {currency}
              {f.price.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() => onAdd?.(f)}
              className="h-12 rounded-full bg-white px-6 text-sm font-bold transition-transform active:scale-95"
              style={{ color: f.can[0] }}
            >
              Add to cart
            </button>
          </div>
        </div>

        {/* the can */}
        <div className="order-1 flex justify-center md:order-2">
          <div key={`c${i}`} className="fz-a relative" style={{ animation: "fz-can .8s cubic-bezier(.2,1.2,.3,1) both" }}>
            <div
              className="relative h-[min(52vh,380px)] w-[min(24vh,176px)] overflow-hidden rounded-[40px] shadow-[0_40px_60px_-20px_rgba(0,0,0,.45)]"
              style={{
                background: `linear-gradient(90deg, ${f.can[0]} 0%, ${f.can[1]} 22%, ${f.can[2]} 38%, ${f.can[1]} 55%, ${f.can[0]} 100%)`,
              }}
            >
              <div className="absolute inset-x-0 top-0 h-6 bg-[linear-gradient(90deg,#9ca3af,#f3f4f6_35%,#d1d5db_55%,#6b7280)]" />
              <div className="absolute inset-x-0 bottom-0 h-4 bg-[linear-gradient(90deg,#9ca3af,#f3f4f6_35%,#d1d5db_55%,#6b7280)]" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
                <span className="text-2xl font-black tracking-tight italic drop-shadow">{brand}</span>
                <span className="h-px w-10 bg-white/60" />
                <span className="text-xs font-bold tracking-[0.25em] uppercase">{f.name}</span>
                <span className="mt-2 rounded-full border border-white/60 px-2 py-0.5 text-[10px] font-semibold">0 g sugar</span>
              </div>
            </div>
            <div className="mx-auto mt-4 h-5 w-[80%] rounded-[50%] bg-black/25 blur-md" />
          </div>
        </div>

        <div className="order-3 flex items-center justify-center gap-3 md:justify-end">
          <button type="button" aria-label="Previous flavour" onClick={() => go(-1)} className="inline-flex size-12 items-center justify-center rounded-full border-2 border-white/60 hover:bg-white/15">
            <ChevronLeft className="size-5" />
          </button>
          <div className="flex gap-1.5">
            {flavors.map((x, k) => (
              <button
                key={x.name}
                type="button"
                aria-label={x.name}
                aria-current={k === i}
                onClick={() => setI(k)}
                className={cn("h-2 rounded-full bg-white transition-all", k === i ? "w-7" : "w-2 opacity-50 hover:opacity-80")}
              />
            ))}
          </div>
          <button type="button" aria-label="Next flavour" onClick={() => go(1)} className="inline-flex size-12 items-center justify-center rounded-full border-2 border-white/60 hover:bg-white/15">
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default FlavorSwitcherHero;
