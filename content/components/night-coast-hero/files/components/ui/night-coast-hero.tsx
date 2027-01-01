"use client";

import { useState } from "react";
import { ArrowUpRight, CalendarDays, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export function NightCoastHero({
  brand = "Marea Charters",
  lines = ["Sail into", "the night", "coast"],
  season = "’27",
  place = "Vernazza, Cinque Terre",
  coords = "44.13° N · 9.68° E",
  image = "https://images.unsplash.com/photo-1788462409194-5e2b97fa9971?auto=format&fit=crop&w=2400&q=80",
  className,
  onSearch,
}: {
  brand?: string;
  /** Headline, one entry per line. */
  lines?: string[];
  season?: string;
  place?: string;
  coords?: string;
  image?: string;
  className?: string;
  onSearch?: (query: { month: string; guests: string }) => void;
}) {
  const [month, setMonth] = useState("July");
  const [guests, setGuests] = useState("4");

  return (
    <section className={cn("relative h-svh min-h-[640px] w-full overflow-hidden bg-[#050816] text-white", className)}>
      <style>{`
        @keyframes nc-drift { from { transform: scale(1.14) translateX(1.5%) } to { transform: scale(1.04) translateX(-1.5%) } }
        @keyframes nc-rise { from { opacity: 0; transform: translateY(28px) } to { opacity: 1; transform: none } }
        .nc-drift { animation: nc-drift 26s ease-in-out infinite alternate }
        .nc-rise { animation: nc-rise .9s cubic-bezier(.2,.8,.2,1) both }
        @media (prefers-reduced-motion: reduce) { .nc-drift, .nc-rise { animation: none } }
      `}</style>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={place} className="nc-drift absolute inset-0 size-full object-cover object-[60%_center]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(5,8,22,.6),transparent_25%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(2,3,10,.9),rgba(2,3,10,.35)_45%,transparent_70%)]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="text-sm font-semibold tracking-[0.25em] uppercase">{brand}</span>
        <nav className="hidden gap-8 text-sm text-white/70 md:flex">
          {["Fleet", "Routes", "Experiences", "Journal"].map((l) => (
            <a key={l} href="#" className="hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-black">
          Reserve
        </a>
      </header>
      <p className="relative z-10 hidden px-10 text-right text-xs leading-relaxed text-white/60 md:block">
        {place}
        <br />
        <span className="tabular-nums">{coords}</span>
      </p>

      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-8 px-6 pb-8 md:flex-row md:items-end md:justify-between md:px-10 md:pb-12">
        <h1 className="text-[clamp(3.2rem,10vw,9.5rem)] leading-[0.84] font-black tracking-[-0.04em] uppercase">
          {lines.map((l, i) => (
            <span key={l} className="nc-rise block" style={{ animationDelay: `${150 + i * 120}ms` }}>
              {l}
            </span>
          ))}
        </h1>
        <div className="flex flex-col items-start gap-4 md:items-end">
          <span className="text-6xl font-black tracking-tighter text-white/90 md:text-8xl">{season}</span>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearch?.({ month, guests });
            }}
            className="flex w-full flex-wrap items-center gap-1 rounded-2xl border border-white/15 bg-white/10 p-1.5 backdrop-blur-xl md:w-auto md:rounded-full"
          >
            <label className="flex items-center gap-2 rounded-full px-3 py-2 text-sm">
              <CalendarDays className="size-4 text-white/60" />
              <span className="sr-only">Month</span>
              <select value={month} onChange={(e) => setMonth(e.target.value)} className="bg-transparent outline-none [&>option]:text-black">
                {["June", "July", "August", "September"].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 rounded-full px-3 py-2 text-sm">
              <Users className="size-4 text-white/60" />
              <span className="sr-only">Guests</span>
              <select value={guests} onChange={(e) => setGuests(e.target.value)} className="bg-transparent outline-none [&>option]:text-black">
                {["2", "4", "6", "8", "12"].map((g) => (
                  <option key={g} value={g}>
                    {g} guests
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-black">
              Check dates <ArrowUpRight className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default NightCoastHero;
