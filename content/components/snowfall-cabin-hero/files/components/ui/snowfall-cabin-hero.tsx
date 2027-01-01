"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, BedDouble, Bath, Ruler } from "lucide-react";
import { cn } from "@/lib/utils";

function rand(i: number) {
  const x = Math.sin(i * 47.853 + 3.1) * 43758.5453;
  return x - Math.floor(x);
}

export interface Listing {
  name: string;
  beds: number;
  baths: number;
  area: string;
  price: string;
}

/** A winter real-estate hero: a photo of a lit cabin under canvas snow that drifts with the pointer. */
export function SnowfallCabinHero({
  brand = "Northfold Estates",
  word = "Quiet",
  script = "ridge",
  listing = { name: "Ridge House", beds: 4, baths: 3, area: "320 m²", price: "$2.4M" },
  image = "https://images.unsplash.com/photo-1741948924635-13a7ddbc6a05?auto=format&fit=crop&w=2400&q=80",
  onBook,
  className,
}: {
  brand?: string;
  /** Big sans word. */
  word?: string;
  /** Italic serif word that overlaps it. */
  script?: string;
  listing?: Listing;
  image?: string;
  onBook?: () => void;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const box = host.current;
    if (!el || !box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let wind = 0;
    let windGoal = 0;
    const flakes = Array.from({ length: 260 }, (_, i) => ({
      x: rand(i + 10),
      y: rand(i + 400),
      z: 0.3 + rand(i + 800) * 0.7,
      p: rand(i + 1200) * Math.PI * 2,
    }));
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.clientWidth;
      h = box.clientHeight;
      el.width = w * dpr;
      el.height = h * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      windGoal = ((e.clientX - r.left) / r.width - 0.5) * 2;
    };
    box.addEventListener("pointermove", onMove);
    let raf = 0;
    let t = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      t += 0.016;
      wind += (windGoal - wind) * 0.02;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += (0.0009 + f.z * 0.0016) * (1 + f.z);
        f.x += (Math.sin(t + f.p) * 0.0004 + wind * 0.0016) * f.z;
        if (f.y > 1.02) {
          f.y = -0.02;
          f.x = Math.random();
        }
        if (f.x > 1.02) f.x = -0.02;
        if (f.x < -0.02) f.x = 1.02;
        ctx.globalAlpha = 0.35 + f.z * 0.6;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(f.x * w, f.y * h, 0.6 + f.z * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    frame();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      box.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section ref={host} className={cn("relative h-svh min-h-[640px] w-full overflow-hidden bg-[#0d1d33] text-white", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={`${listing.name}, a lit cabin in a snowy forest`} className="absolute inset-0 size-full object-cover object-[60%_center]" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,14,26,.65),transparent_45%,rgba(8,14,26,.35))]" />
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="text-sm font-semibold tracking-[0.2em] uppercase">{brand}</span>
        <nav className="hidden gap-8 text-sm text-white/75 md:flex">
          {["Homes", "Regions", "Sell", "About"].map((l) => (
            <a key={l} href="#" className="hover:text-white">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full border border-white/40 px-4 py-1.5 text-sm backdrop-blur hover:bg-white/10">
          Contact
        </a>
      </header>

      <h1 className="pointer-events-none relative z-10 px-6 pt-4 md:px-10">
        <span className="block text-[clamp(4.5rem,17vw,15rem)] leading-[0.8] font-black tracking-[-0.05em] uppercase drop-shadow-[0_10px_30px_rgba(0,0,0,.25)]">{word}</span>
        <span className="-mt-[0.35em] block pl-[0.6em] font-serif text-[clamp(3.5rem,12vw,10rem)] leading-none text-[#ffd394] italic">{script}</span>
      </h1>

      <aside className="absolute right-4 bottom-6 z-10 w-[min(92vw,320px)] rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl md:top-28 md:right-10 md:bottom-auto">
        <p className="text-xs tracking-widest text-white/60 uppercase">Featured listing</p>
        <h2 className="mt-1 text-2xl font-semibold">{listing.name}</h2>
        <ul className="mt-4 flex gap-4 text-sm text-white/85">
          <li className="flex items-center gap-1.5">
            <BedDouble className="size-4" /> {listing.beds} bd
          </li>
          <li className="flex items-center gap-1.5">
            <Bath className="size-4" /> {listing.baths} ba
          </li>
          <li className="flex items-center gap-1.5">
            <Ruler className="size-4" /> {listing.area}
          </li>
        </ul>
        <div className="mt-5 flex items-center justify-between">
          <span className="text-2xl font-semibold">{listing.price}</span>
          <button type="button" onClick={onBook} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-[#0d1d33]">
            Book a viewing <ArrowUpRight className="size-4" />
          </button>
        </div>
      </aside>
    </section>
  );
}

export default SnowfallCabinHero;
