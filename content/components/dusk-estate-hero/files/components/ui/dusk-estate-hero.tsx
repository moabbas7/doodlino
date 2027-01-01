"use client";

import { useState } from "react";
import { ArrowUpRight, Bath, BedDouble, MapPin, Ruler, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EstateListing {
  name: string;
  place: string;
  beds: number;
  baths: number;
  area: string;
  price: string;
}

/**
 * A real-estate hero on a dusk photo: a slow push-in, a hotspot pinned to the house
 * (it stays on the house however the photo is cropped) and a glass search bar.
 */
export function DuskEstateHero({
  brand = "Haus Atelier",
  title = ["Homes that", "hold the light."],
  image = "https://images.unsplash.com/photo-1748063578185-3d68121b11ff?auto=format&fit=crop&w=2400&q=80",
  ratio = 1.286,
  pin = [56, 52],
  listing = { name: "Villa Serrano", place: "Costa Brava, Spain", beds: 5, baths: 4, area: "420 m²", price: "€4,200,000" },
  onSearch,
  className,
}: {
  brand?: string;
  title?: [string, string];
  image?: string;
  /** Width ÷ height of the photo, so the pin can follow the crop. */
  ratio?: number;
  /** Where the pin sits on the photo, in percent [x, y]. */
  pin?: [number, number];
  listing?: EstateListing;
  onSearch?: (query: { place: string; type: string; budget: string }) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(true);
  const [place, setPlace] = useState("");
  const [type, setType] = useState("Villa");
  const [budget, setBudget] = useState("€2M – €5M");

  // A box with the photo's own aspect ratio that always covers the section.
  const W = `max(100cqw, calc(100cqh * ${ratio}))`;

  return (
    <section className={cn("relative flex h-svh min-h-[660px] w-full flex-col overflow-hidden bg-[#141210] text-white [container-type:size]", className)}>
      <style>{`
        @keyframes de-push { from { transform: scale(1.12) } to { transform: scale(1) } }
        @keyframes de-ping { 0% { transform: scale(1); opacity: .7 } 100% { transform: scale(2.6); opacity: 0 } }
        @keyframes de-rise { from { opacity: 0; transform: translateY(22px) } to { opacity: 1; transform: none } }
        .de-push { animation: de-push 14s cubic-bezier(.2,.6,.2,1) both }
        .de-ping { animation: de-ping 1.8s ease-out infinite }
        .de-rise { animation: de-rise .9s cubic-bezier(.2,.8,.2,1) both }
        @media (prefers-reduced-motion: reduce) { .de-push, .de-ping, .de-rise { animation: none } }
      `}</style>

      <div
        className="de-push absolute"
        style={{ width: W, aspectRatio: ratio, left: `calc((100cqw - ${W}) / 2)`, top: `calc((100cqh - ${W} / ${ratio}) / 2)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={`${listing.name}, ${listing.place}`} className="size-full object-cover" />
        <div className="absolute" style={{ left: `${pin[0]}%`, top: `${pin[1]}%` }}>
          <button
            type="button"
            aria-expanded={open}
            aria-label={`${open ? "Hide" : "Show"} ${listing.name}`}
            onClick={() => setOpen((o) => !o)}
            className="relative z-20 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/30 backdrop-blur"
          >
            <span className="de-ping absolute inset-0 rounded-full bg-white/50" />
            <span className="size-2.5 rounded-full bg-white" />
          </button>
        </div>
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(20,18,16,.55),transparent_30%,transparent_55%,rgba(20,18,16,.85))]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="font-serif text-xl italic">{brand}</span>
        <nav className="hidden gap-8 text-sm text-white/75 md:flex">
          {["Buy", "Rent", "New builds", "Journal"].map((l) => (
            <a key={l} href="#" className="hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-[#141210]">
          List your home
        </a>
      </header>

      <h1 className="relative z-10 px-6 pt-6 font-serif text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.02em] md:px-10 md:pt-10">
        <span className="de-rise block" style={{ animationDelay: "200ms" }}>
          {title[0]}
        </span>
        <span className="de-rise block italic" style={{ animationDelay: "320ms" }}>
          {title[1]}
        </span>
      </h1>

      {open && (
        <article className="absolute top-[28%] right-4 z-10 w-64 animate-in rounded-2xl border border-white/20 bg-[#141210]/55 p-4 backdrop-blur-xl duration-300 fade-in slide-in-from-bottom-2 md:right-10 md:w-72">
          <p className="flex items-center gap-1 text-xs text-white/60">
            <MapPin className="size-3.5" /> {listing.place}
          </p>
          <h2 className="mt-1 text-lg font-semibold">{listing.name}</h2>
          <ul className="mt-3 flex gap-3 text-xs text-white/80">
            <li className="flex items-center gap-1">
              <BedDouble className="size-3.5" /> {listing.beds} bd
            </li>
            <li className="flex items-center gap-1">
              <Bath className="size-3.5" /> {listing.baths} ba
            </li>
            <li className="flex items-center gap-1">
              <Ruler className="size-3.5" /> {listing.area}
            </li>
          </ul>
          <div className="mt-4 flex items-center justify-between">
            <span className="font-semibold">{listing.price}</span>
            <a href="#" className="inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline">
              View home <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </article>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearch?.({ place, type, budget });
        }}
        className="de-rise relative z-10 mx-4 mt-auto mb-6 grid gap-1 rounded-3xl border border-white/20 bg-white/12 p-2 backdrop-blur-xl md:mx-10 md:mb-10 md:max-w-3xl md:grid-cols-[1.4fr_1fr_1fr_auto] md:rounded-full"
        style={{ animationDelay: "500ms" }}
      >
        <label className="flex flex-col rounded-full px-4 py-2 hover:bg-white/10">
          <span className="text-[11px] text-white/60">Location</span>
          <input
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder="City, region or postcode"
            className="bg-transparent text-sm outline-none placeholder:text-white/50"
          />
        </label>
        <label className="flex flex-col rounded-full px-4 py-2 hover:bg-white/10">
          <span className="text-[11px] text-white/60">Type</span>
          <select value={type} onChange={(e) => setType(e.target.value)} className="bg-transparent text-sm outline-none [&>option]:text-black">
            {["Villa", "Apartment", "Penthouse", "Townhouse"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col rounded-full px-4 py-2 hover:bg-white/10">
          <span className="text-[11px] text-white/60">Budget</span>
          <select value={budget} onChange={(e) => setBudget(e.target.value)} className="bg-transparent text-sm outline-none [&>option]:text-black">
            {["Up to €1M", "€1M – €2M", "€2M – €5M", "€5M +"].map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#141210]">
          <Search className="size-4" /> Search
        </button>
      </form>
    </section>
  );
}

export default DuskEstateHero;
