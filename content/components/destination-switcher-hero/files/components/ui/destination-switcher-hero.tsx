"use client";

import { useEffect, useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Destination {
  name: string;
  region: string;
  tagline: string;
  days: number;
  price: string;
  image: string;
}

const photo = (id: string, w = 1920) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const DESTINATIONS: Destination[] = [
  {
    name: "Dunes",
    region: "Sahara, Morocco",
    tagline: "Nine tents, one fire, and a camel ride out at first light.",
    days: 7,
    price: "$2,140",
    image: photo("photo-1488197047962-b48492212cda"),
  },
  {
    name: "Atoll",
    region: "Baa Atoll, Maldives",
    tagline: "A house on stilts with the reef at the bottom of the ladder.",
    days: 9,
    price: "$4,380",
    image: photo("photo-1576475510454-b0af18970e6d"),
  },
  {
    name: "Aurora",
    region: "Tromsø, Norway",
    tagline: "Four nights out with a guide who knows where the clouds break.",
    days: 6,
    price: "$2,960",
    image: photo("photo-1488415032361-b7e238421f1b"),
  },
  {
    name: "Alpine",
    region: "Banff, Canada",
    tagline: "Glacier lakes by canoe, then hut to hut on foot.",
    days: 8,
    price: "$3,240",
    image: photo("photo-1448518340475-e3c680e9b4be"),
  },
];

/** A travel hero that cycles destinations: full-bleed crossfades, a giant name and thumbnail cards with a timer. */
export function DestinationSwitcherHero({
  brand = "Altitude",
  destinations = DESTINATIONS,
  interval = 6500,
  onPlan,
  className,
}: {
  brand?: string;
  destinations?: Destination[];
  /** Milliseconds each destination stays up. */
  interval?: number;
  onPlan?: (destination: Destination) => void;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const d = destinations[index];
  const n = destinations.length;

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % n), interval);
    return () => window.clearTimeout(t);
  }, [index, paused, n, interval]);

  return (
    <section className={cn("relative flex h-svh min-h-[680px] w-full flex-col overflow-hidden bg-[#0b0d10] text-white", className)}>
      <style>{`
        @keyframes ds-fill { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @keyframes ds-in { from { opacity: 0; transform: translateY(.18em) } to { opacity: 1; transform: none } }
        .ds-in { animation: ds-in .9s cubic-bezier(.2,.8,.2,1) both }
        @media (prefers-reduced-motion: reduce) { .ds-in { animation: none } .ds-bar { display: none } }
      `}</style>

      {destinations.map((x, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={x.name}
          src={x.image}
          alt={i === index ? `${x.name}, ${x.region}` : ""}
          aria-hidden={i !== index}
          className={cn(
            "absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[1600ms] ease-out",
            i === index ? "scale-100 opacity-100" : "scale-110 opacity-0",
          )}
        />
      ))}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,13,16,.85),transparent_55%),linear-gradient(to_bottom,rgba(11,13,16,.45),transparent_25%)]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="text-lg font-semibold tracking-tight">{brand}</span>
        <nav className="hidden gap-8 text-sm text-white/75 md:flex">
          {["Journeys", "Guides", "Stays", "Stories"].map((l) => (
            <a key={l} href="#" className="hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm backdrop-blur-md hover:bg-white/20">
          Plan a trip
        </a>
      </header>

      <div className="relative z-10 mt-auto flex flex-col gap-8 px-6 pb-8 lg:flex-row lg:items-end lg:justify-between md:px-10 md:pb-10">
        <div key={index} className="max-w-2xl">
          <p className="ds-in flex items-center gap-1.5 text-sm text-white/80">
            <MapPin className="size-4" /> {d.region}
          </p>
          <h1 className="ds-in mt-2 text-[clamp(4.5rem,14vw,12rem)] leading-[0.8] font-semibold tracking-[-0.06em]" style={{ animationDelay: "80ms" }}>
            {d.name}
          </h1>
          <p className="ds-in mt-5 max-w-md text-white/80" style={{ animationDelay: "160ms" }}>
            {d.tagline}
          </p>
          <div className="ds-in mt-6 flex flex-wrap items-center gap-5" style={{ animationDelay: "240ms" }}>
            <button
              type="button"
              onClick={() => onPlan?.(d)}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#0b0d10]"
            >
              Plan this trip <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <span className="text-sm text-white/75">
              {d.days} days · from <span className="text-white">{d.price}</span>
            </span>
          </div>
        </div>

        <div
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="-mx-6 flex shrink-0 gap-3 overflow-x-auto px-6 pb-1 [scrollbar-width:none] md:mx-0 md:px-0"
        >
          {destinations.map((x, i) => (
            <button
              key={x.name}
              type="button"
              aria-label={`Show ${x.name}, ${x.region}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "group relative w-36 shrink-0 overflow-hidden rounded-2xl border text-left transition-[border-color,opacity] lg:w-28 xl:w-36",
                i === index ? "border-white/70" : "border-white/15 opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.image.replace("w=2400", "w=400")} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgba(0,0,0,.7),transparent)] px-3 pt-6 pb-2.5 text-sm font-medium">
                <span className="mr-1.5 text-xs text-white/60 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {x.name}
              </span>
              <span className="absolute inset-x-0 top-0 h-0.5 bg-white/20">
                {i === index && (
                  <span
                    key={index}
                    className="ds-bar block h-full origin-left bg-white"
                    style={{ animation: `ds-fill ${interval}ms linear both`, animationPlayState: paused ? "paused" : "running" }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default DestinationSwitcherHero;
