"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Colorway {
  name: string;
  /** Swatch colour for the picker and the marquee stars. */
  swatch: string;
  /** Product photo for this colourway. */
  image: string;
}

/**
 * A fashion drop hero: giant marquee rows that speed up and lean as you scroll
 * or move the pointer, around a product card that swaps photos per colourway.
 */
export function KineticMarqueeHero({
  brand = "KOLD",
  rows = ["Winter drop", "Shell 01", "Made for weather"],
  product = "Shell 01 Puffer",
  price = "€240",
  colorways,
  sizes = ["XS", "S", "M", "L", "XL"],
  onAdd,
  className,
}: {
  brand?: string;
  rows?: string[];
  product?: string;
  price?: string;
  colorways: Colorway[];
  sizes?: string[];
  onAdd?: (choice: { colorway: string; size: string }) => void;
  className?: string;
}) {
  const host = useRef<HTMLElement>(null);
  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const [color, setColor] = useState(0);
  const [size, setSize] = useState(sizes[2] ?? sizes[0]);
  const c = colorways[color];

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offsets = rows.map(() => 0);
    let boost = 0;
    let lastX = 0;
    let raf = 0;
    const onWheel = (e: WheelEvent) => (boost += Math.max(-40, Math.min(40, e.deltaY * 0.08)));
    const onMove = (e: PointerEvent) => {
      boost += Math.max(-10, Math.min(10, (e.clientX - lastX) * 0.05));
      lastX = e.clientX;
    };
    box.addEventListener("wheel", onWheel, { passive: true });
    box.addEventListener("pointermove", onMove);
    const frame = () => {
      raf = requestAnimationFrame(frame);
      boost *= 0.92;
      tracks.current.forEach((el, i) => {
        if (!el) return;
        const dir = i % 2 ? 1 : -1;
        offsets[i] += (still ? 0 : 0.6 + Math.abs(boost)) * dir * (boost < 0 ? -1 : 1);
        const half = el.scrollWidth / 2;
        if (offsets[i] <= -half) offsets[i] += half;
        if (offsets[i] > 0) offsets[i] -= half;
        el.style.transform = `translateX(${offsets[i]}px) skewX(${Math.max(-12, Math.min(12, -boost * dir * 0.6))}deg)`;
      });
    };
    frame();
    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener("wheel", onWheel);
      box.removeEventListener("pointermove", onMove);
    };
  }, [rows]);

  return (
    <section ref={host} className={cn("relative flex h-svh min-h-[680px] w-full flex-col overflow-hidden bg-[#ebe7df] text-[#111]", className)}>
      <header className="relative z-20 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="text-2xl font-black tracking-[-0.06em]">{brand}</span>
        <nav className="hidden gap-7 text-sm font-medium md:flex">
          {["New", "Men", "Women", "Lookbook"].map((l) => (
            <a key={l} href="#" className="opacity-70 hover:opacity-100">
              {l}
            </a>
          ))}
        </nav>
        <button type="button" aria-label="Bag" className="inline-flex size-10 items-center justify-center rounded-full bg-[#111] text-white">
          <ShoppingBag className="size-4" />
        </button>
      </header>

      <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-2 select-none">
        {rows.map((r, i) => (
          <div key={r} className="overflow-hidden whitespace-nowrap">
            <div
              ref={(el) => {
                tracks.current[i] = el;
              }}
              className={cn(
                "inline-flex text-[clamp(4rem,14vw,12rem)] leading-[0.9] font-black tracking-[-0.05em] uppercase will-change-transform",
                i % 2 ? "text-transparent [-webkit-text-stroke:2px_#111]" : "",
              )}
            >
              {Array.from({ length: 8 }, (_, k) => (
                <span key={k} className="px-6">
                  {r} <span style={{ color: i % 2 ? undefined : c.swatch }}>✦</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-6">
        <article className="w-[min(88vw,340px)] rounded-[28px] bg-white/80 p-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,.35)] backdrop-blur-xl">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#e4e1db]">
            {colorways.map((cw, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={cw.name}
                src={cw.image}
                alt={i === color ? `${product} in ${cw.name}` : ""}
                aria-hidden={i !== color}
                className={cn(
                  "absolute inset-0 size-full object-cover transition-[opacity,transform] duration-500",
                  i === color ? "scale-100 opacity-100" : "scale-105 opacity-0",
                )}
              />
            ))}
            <span className="absolute top-3 left-3 rounded-full bg-[#111] px-2.5 py-1 text-[10px] font-bold tracking-widest text-white uppercase">New</span>
          </div>
          <div className="mt-4 flex items-start justify-between">
            <div>
              <h1 className="text-lg font-bold tracking-tight">{product}</h1>
              <p className="text-sm text-black/50">{c.name}</p>
            </div>
            <span className="text-lg font-bold">{price}</span>
          </div>
          <div role="radiogroup" aria-label="Colour" className="mt-3 flex gap-2">
            {colorways.map((cw, i) => (
              <button
                key={cw.name}
                type="button"
                role="radio"
                aria-checked={i === color}
                aria-label={cw.name}
                onClick={() => setColor(i)}
                className={cn("size-7 rounded-full ring-offset-2 transition", i === color ? "ring-2 ring-[#111]" : "hover:scale-110")}
                style={{ background: cw.swatch }}
              />
            ))}
          </div>
          <div role="radiogroup" aria-label="Size" className="mt-3 grid grid-cols-5 gap-1.5">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={s === size}
                onClick={() => setSize(s)}
                className={cn("h-9 rounded-lg border text-xs font-semibold transition-colors", s === size ? "border-[#111] bg-[#111] text-white" : "border-black/15 hover:border-black/40")}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onAdd?.({ colorway: c.name, size })}
            className="mt-4 h-12 w-full rounded-full bg-[#111] text-sm font-bold text-white transition-transform active:scale-[0.98]"
          >
            Add to bag
          </button>
        </article>
      </div>
    </section>
  );
}

export default KineticMarqueeHero;
