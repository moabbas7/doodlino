"use client";

import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A construction hero on blueprint paper: the brand letters drop into place,
 * dimension lines draw themselves and a crosshair tracks the pointer.
 */
export function BlueprintHero({
  word = "ATLAS",
  company = "Atlas Build Co.",
  tagline = "Built to outlast the drawings.",
  description = "Commercial towers, bridges and public spaces, delivered on schedule since 1998.",
  sheet = { project: "Harbor Tower", number: "A-101", scale: "1:200", date: "12.2026" },
  className,
}: {
  word?: string;
  company?: string;
  tagline?: string;
  description?: string;
  /** Contents of the title block in the corner. */
  sheet?: { project: string; number: string; scale: string; date: string };
  className?: string;
}) {
  const [run, setRun] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const letters = word.split("");
  const settle = 300 + letters.length * 130 + 500;

  return (
    <section
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setCursor({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onPointerLeave={() => setCursor(null)}
      className={cn("relative flex h-svh min-h-[640px] w-full flex-col overflow-hidden bg-[#0c3a86] font-mono text-white", className)}
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.16) 1px, transparent 1px), linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
        backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
      }}
    >
      <style>{`
        @keyframes bp-drop {
          0% { transform: translateY(-110vh) rotate(var(--r)); }
          70% { transform: translateY(4%) rotate(0); }
          85% { transform: translateY(-3%) rotate(0); }
          100% { transform: none; }
        }
        @keyframes bp-draw { to { stroke-dashoffset: 0 } }
        @keyframes bp-fade { from { opacity: 0 } to { opacity: 1 } }
        @media (prefers-reduced-motion: reduce) { .bp-a { animation: none !important; stroke-dashoffset: 0 !important; opacity: 1 !important } }
      `}</style>

      {cursor && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute inset-y-0 w-px bg-white/40" style={{ left: cursor.x }} />
          <div className="absolute inset-x-0 h-px bg-white/40" style={{ top: cursor.y }} />
          <span className="absolute rounded bg-white px-1.5 py-0.5 text-[10px] text-[#0c3a86]" style={{ left: cursor.x + 10, top: cursor.y + 10 }}>
            X {String(Math.round(cursor.x)).padStart(4, "0")} · Y {String(Math.round(cursor.y)).padStart(4, "0")}
          </span>
        </div>
      )}

      <header className="relative z-10 flex items-center justify-between border-b border-white/25 px-6 py-4 text-xs tracking-widest uppercase md:px-10">
        <span className="font-bold">{company}</span>
        <nav className="hidden gap-8 md:flex">
          {["Projects", "Services", "Safety", "Careers"].map((l) => (
            <a key={l} href="#" className="opacity-75 hover:opacity-100">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="border border-white px-3 py-1.5 hover:bg-white hover:text-[#0c3a86]">
          Get a quote
        </a>
      </header>

      <div key={run} className="relative z-10 flex flex-1 flex-col items-center justify-center px-6">
        <div className="relative">
          <h1 aria-label={word} className="flex font-sans text-[clamp(4.5rem,20vw,17rem)] leading-[0.8] font-black tracking-[-0.03em]">
            {letters.map((l, i) => (
              <span
                key={i}
                aria-hidden
                className="bp-a inline-block"
                style={{ ["--r" as string]: `${(i % 2 ? 1 : -1) * (8 + i * 4)}deg`, animation: `bp-drop .9s cubic-bezier(.5,0,.4,1) ${300 + i * 130}ms both` }}
              >
                {l}
              </span>
            ))}
          </h1>
          {/* dimension lines */}
          <svg aria-hidden className="absolute -bottom-10 left-0 h-8 w-full overflow-visible" preserveAspectRatio="none">
            <line x1="0" y1="10" x2="0" y2="26" stroke="white" />
            <line x1="100%" y1="10" x2="100%" y2="26" stroke="white" />
            <line
              x1="0"
              y1="18"
              x2="100%"
              y2="18"
              stroke="white"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              className="bp-a"
              style={{ animation: `bp-draw 1.1s ease-out ${settle}ms forwards` }}
            />
          </svg>
          <span className="bp-a absolute -bottom-12 left-1/2 -translate-x-1/2 bg-[#0c3a86] px-2 text-xs" style={{ animation: `bp-fade .4s ${settle + 900}ms both` }}>
            48.20 m
          </span>
          <svg aria-hidden className="absolute top-0 -right-10 hidden h-full w-8 overflow-visible sm:block">
            <line x1="10" y1="0" x2="26" y2="0" stroke="white" />
            <line x1="10" y1="100%" x2="26" y2="100%" stroke="white" />
            <line
              x1="18"
              y1="0"
              x2="18"
              y2="100%"
              stroke="white"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              className="bp-a"
              style={{ animation: `bp-draw 1s ease-out ${settle + 300}ms forwards` }}
            />
          </svg>
          <span
            className="bp-a absolute top-1/2 -right-16 hidden origin-center -translate-y-1/2 rotate-90 bg-[#0c3a86] px-1 text-xs sm:block"
            style={{ animation: `bp-fade .4s ${settle + 1100}ms both` }}
          >
            14.6 m
          </span>
        </div>
        <p className="bp-a mt-20 text-center font-sans text-2xl font-semibold md:text-3xl" style={{ animation: `bp-fade .6s ${settle}ms both` }}>
          {tagline}
        </p>
        <p className="bp-a mt-3 max-w-md text-center text-sm text-white/75" style={{ animation: `bp-fade .6s ${settle + 150}ms both` }}>
          {description}
        </p>
        <div className="bp-a mt-7 flex gap-3" style={{ animation: `bp-fade .6s ${settle + 300}ms both` }}>
          <a href="#" className="inline-flex h-11 items-center gap-2 bg-white px-5 text-sm font-bold text-[#0c3a86]">
            Start a project <ArrowRight className="size-4" />
          </a>
          <button type="button" onClick={() => setRun((r) => r + 1)} className="inline-flex h-11 items-center gap-2 border border-white/60 px-4 text-sm hover:bg-white/10">
            <RotateCcw className="size-4" /> Replay
          </button>
        </div>
      </div>

      <dl className="relative z-10 m-4 ml-auto hidden grid-cols-2 border border-white/60 text-[10px] tracking-wider uppercase sm:grid md:m-6 md:ml-auto">
        {Object.entries(sheet).map(([k, v]) => (
          <div key={k} className="border border-white/30 px-3 py-1.5">
            <dt className="opacity-60">{k}</dt>
            <dd className="text-xs font-bold">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default BlueprintHero;
