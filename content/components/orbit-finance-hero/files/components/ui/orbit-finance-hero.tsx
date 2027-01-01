"use client";

import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowRight, Repeat, Snowflake } from "lucide-react";
import { cn } from "@/lib/utils";

const RINGS = [
  { r: 120, speed: 22, coins: ["$", "€"] },
  { r: 190, speed: 34, coins: ["£", "¥", "₹"] },
  { r: 260, speed: 48, coins: ["₩", "CHF", "A$", "₺"] },
];

const EVENTS = [
  { icon: ArrowDownLeft, title: "+$1,240.00", sub: "Received from Ana Ruiz" },
  { icon: Repeat, title: "€320 → $347.20", sub: "Converted at mid-market rate" },
  { icon: Snowflake, title: "Card frozen", sub: "Travel card · ending 4821" },
];

/** A fintech hero: currencies orbit a glowing core while the balance ticks up. */
export function OrbitFinanceHero({
  brand = "Orbitpay",
  title = "Money that moves at your speed.",
  description = "Hold 30+ currencies, send anywhere in seconds and spend abroad with no hidden fees.",
  startBalance = 48210.32,
  accent = "#b8ff4f",
  className,
}: {
  brand?: string;
  title?: string;
  description?: string;
  startBalance?: number;
  accent?: string;
  className?: string;
}) {
  const [balance, setBalance] = useState(startBalance);
  const [event, setEvent] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let step = 0;
    const id = window.setInterval(() => {
      step++;
      setBalance((b) => b + ((step * 7919) % 900) / 10 + 3.17);
      if (step % 2 === 0) setEvent((e) => (e + 1) % EVENTS.length);
    }, 1600);
    return () => window.clearInterval(id);
  }, []);

  const ev = EVENTS[event];
  const [whole, cents] = balance.toFixed(2).split(".");

  return (
    <section className={cn("relative flex h-svh min-h-[660px] w-full flex-col overflow-hidden bg-[#050b14] text-white", className)}>
      <style>{`
        @keyframes of-spin { to { transform: rotate(360deg) } }
        @keyframes of-unspin { to { transform: rotate(-360deg) } }
        @keyframes of-pulse { 0%,100% { transform: scale(1); opacity: .85 } 50% { transform: scale(1.08); opacity: 1 } }
        @media (prefers-reduced-motion: reduce) { .of-a, .of-a * { animation: none !important } }
      `}</style>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_60%_at_70%_50%,rgba(184,255,79,.10),transparent_70%)]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="flex items-center gap-2 font-semibold">
          <span className="size-5 rounded-full" style={{ background: `conic-gradient(${accent}, #22d3ee, ${accent})` }} />
          {brand}
        </span>
        <nav className="hidden gap-8 text-sm text-white/60 md:flex">
          {["Personal", "Business", "Cards", "Rates"].map((l) => (
            <a key={l} href="#" className="hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full border border-white/15 px-4 py-1.5 text-sm hover:bg-white/5">
          Log in
        </a>
      </header>

      <div className="relative z-10 grid flex-1 items-center gap-10 px-6 md:grid-cols-2 md:px-10">
        <div className="max-w-lg">
          <p className="text-sm text-white/50">Total balance</p>
          <p className="mt-1 font-mono text-4xl font-semibold tracking-tight tabular-nums md:text-5xl" aria-live="off">
            ${Number(whole).toLocaleString("en-US")}
            <span className="text-white/40">.{cents}</span>
          </p>
          <h1 className="mt-8 text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[1] font-semibold tracking-[-0.03em] text-balance">{title}</h1>
          <p className="mt-5 text-lg text-white/60">{description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#" className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold text-black" style={{ background: accent }}>
              Open an account <ArrowRight className="size-4" />
            </a>
            <a href="#" className="inline-flex h-12 items-center rounded-full border border-white/15 px-6 text-sm hover:bg-white/5">
              See pricing
            </a>
          </div>
        </div>

        <div aria-hidden className="of-a relative mx-auto hidden aspect-square w-[min(560px,90%)] md:block">
          <div className="absolute inset-0 m-auto size-28 rounded-full" style={{ background: `radial-gradient(circle, ${accent}, rgba(184,255,79,.15) 60%, transparent 70%)`, animation: "of-pulse 3s ease-in-out infinite" }} />
          <div className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-[#050b14] font-bold" style={{ color: accent, boxShadow: `0 0 40px ${accent}` }}>
            ◎
          </div>
          {RINGS.map((ring, ri) => (
            <div
              key={ri}
              className="absolute top-1/2 left-1/2 rounded-full border border-white/10"
              style={{ width: ring.r * 2, height: ring.r * 2, marginLeft: -ring.r, marginTop: -ring.r, animation: `of-spin ${ring.speed}s linear infinite ${ri % 2 ? "reverse" : ""}` }}
            >
              {ring.coins.map((coin, ci) => {
                const a = (ci / ring.coins.length) * Math.PI * 2;
                return (
                  <span
                    key={coin}
                    className="absolute flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-xs font-bold backdrop-blur"
                    style={{
                      left: ring.r + Math.cos(a) * ring.r - 22,
                      top: ring.r + Math.sin(a) * ring.r - 22,
                      animation: `of-unspin ${ring.speed}s linear infinite ${ri % 2 ? "reverse" : ""}`,
                    }}
                  >
                    {coin}
                  </span>
                );
              })}
            </div>
          ))}
          <div
            key={event}
            className="absolute right-0 bottom-[12%] flex animate-in items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3 pr-5 backdrop-blur-xl duration-500 fade-in slide-in-from-bottom-3"
          >
            <span className="flex size-9 items-center justify-center rounded-full text-black" style={{ background: accent }}>
              <ev.icon className="size-4" />
            </span>
            <span>
              <span className="block text-sm font-semibold">{ev.title}</span>
              <span className="block text-xs text-white/55">{ev.sub}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrbitFinanceHero;
