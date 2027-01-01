"use client";

import { useState } from "react";
import { ArrowRight, Flame, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BurgerItem {
  name: string;
  description: string;
  price: string;
  kcal: number;
  image: string;
}

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=2400&q=80`;

const ITEMS: BurgerItem[] = [
  {
    name: "Double Smash",
    description: "Two dry-aged patties crisped on the plancha, American cheese, house pickles, burnt-onion mayo.",
    price: "$14",
    kcal: 980,
    image: photo("photo-1651993841930-946a700c1524"),
  },
  {
    name: "Garden Stack",
    description: "Charred mushroom and black-bean patty, butter lettuce, tomato, pickled red onion.",
    price: "$12",
    kcal: 640,
    image: photo("photo-1585238341710-4d3ff484184d"),
  },
  {
    name: "The Classic",
    description: "One patty, aged cheddar, shredded iceberg, tomato and our sauce. Fries on the side.",
    price: "$11",
    kcal: 870,
    image: photo("photo-1673166516558-3f1b88a22db8"),
  },
];

/** A late-night burger joint hero: menu pills crossfade full-bleed food photos under a big stacked headline. */
export function SmashBurgerHero({
  brand = "Ember & Bun",
  lines = ["Smashed", "to order."],
  hours = "Open now · until 2 AM",
  address = "214 Mercer St",
  badge = "Never frozen • Ground every morning • ",
  items = ITEMS,
  onOrder,
  className,
}: {
  brand?: string;
  /** Two lines; the second is set in the accent colour. */
  lines?: [string, string];
  hours?: string;
  address?: string;
  /** Text that runs around the spinning badge. */
  badge?: string;
  items?: BurgerItem[];
  onOrder?: (item: BurgerItem) => void;
  className?: string;
}) {
  const [active, setActive] = useState(0);
  const item = items[active];
  const amount = (p: string) => parseFloat(p.replace(/[^0-9.]/g, ""));
  const cheapest = items.reduce((min, it) => (amount(it.price) < amount(min) ? it.price : min), items[0].price);

  return (
    <section className={cn("relative flex h-svh min-h-[660px] w-full flex-col overflow-hidden bg-[#0d0906] text-[#f7ead6]", className)}>
      <style>{`
        @keyframes sb-spin { to { transform: rotate(360deg) } }
        @keyframes sb-up { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
        .sb-spin { animation: sb-spin 18s linear infinite }
        .sb-up { animation: sb-up .6s cubic-bezier(.2,.8,.2,1) both }
        @media (prefers-reduced-motion: reduce) { .sb-spin, .sb-up { animation: none } }
      `}</style>

      {items.map((it, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={it.name}
          src={it.image}
          alt={i === active ? it.name : ""}
          aria-hidden={i !== active}
          className={cn(
            "absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[1200ms] ease-out",
            i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
          )}
        />
      ))}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(13,9,6,.75)_100%)]" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(13,9,6,.95)_5%,transparent_50%)]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="text-lg font-black tracking-tight">{brand}</span>
        <nav className="hidden gap-8 text-sm text-[#f7ead6]/70 md:flex">
          {["Menu", "Locations", "Catering", "Gift cards"].map((l) => (
            <a key={l} href="#" className="hover:text-[#f7ead6]">
              {l}
            </a>
          ))}
        </nav>
        <span className="flex items-center gap-2 text-xs md:text-sm">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#7ee081] opacity-60" />
            <span className="size-2 rounded-full bg-[#7ee081]" />
          </span>
          {hours}
        </span>
      </header>

      <div className="relative z-10 flex items-start justify-between px-6 pt-4 md:px-10 md:pt-8">
        <h1 className="text-[clamp(3.4rem,11vw,10rem)] leading-[0.82] font-black tracking-[-0.05em] uppercase">
          <span className="block">{lines[0]}</span>
          <span className="block text-[#ff6b1a]">{lines[1]}</span>
        </h1>
        <div aria-hidden className="relative hidden size-36 shrink-0 md:block lg:size-44">
          <svg viewBox="0 0 200 200" className="sb-spin size-full">
            <defs>
              <path id="sb-ring" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" />
            </defs>
            <text className="fill-[#f7ead6] text-[14px] font-bold uppercase">
              <textPath href="#sb-ring" textLength="486" lengthAdjust="spacing">
                {badge}
              </textPath>
            </text>
          </svg>
          <span className="absolute inset-0 m-auto flex size-20 flex-col items-center justify-center rounded-full bg-[#ff6b1a] text-[#0d0906] lg:size-24">
            <span className="text-[10px] font-bold tracking-widest uppercase">from</span>
            <span className="text-2xl font-black lg:text-3xl">{cheapest}</span>
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-auto flex flex-col gap-6 px-6 pb-8 md:flex-row md:items-end md:justify-between md:px-10 md:pb-10">
        <div key={active} className="sb-up max-w-md">
          <p className="flex items-center gap-3 text-xs text-[#f7ead6]/60">
            <span className="inline-flex items-center gap-1">
              <Flame className="size-3.5 text-[#ff6b1a]" /> {item.kcal} kcal
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" /> {address}
            </span>
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">{item.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#f7ead6]/75">{item.description}</p>
        </div>

        <div className="flex flex-col gap-3 md:items-end">
          <div role="tablist" aria-label="Menu" className="flex gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/30 p-1 backdrop-blur-md [scrollbar-width:none]">
            {items.map((it, i) => (
              <button
                key={it.name}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={cn(
                  "h-9 shrink-0 rounded-full px-3.5 text-sm font-medium transition-colors md:px-4",
                  i === active ? "bg-[#f7ead6] text-[#0d0906]" : "text-[#f7ead6]/75 hover:text-[#f7ead6]",
                )}
              >
                {it.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onOrder?.(item)}
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#ff6b1a] px-6 text-sm font-bold text-[#0d0906] transition-transform active:scale-[0.98]"
          >
            Order for pickup · {item.price}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default SmashBurgerHero;
