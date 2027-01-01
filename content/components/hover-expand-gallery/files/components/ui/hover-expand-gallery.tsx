"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface GalleryPanel {
  title: string;
  subtitle?: string;
  /** Image URL, or leave empty and pass `background`. */
  image?: string;
  /** Any CSS background, used when there is no image. */
  background?: string;
}

/** Panels share a row (a column on phones); the hovered, tapped or focused one grows to reveal its caption. */
export function HoverExpandGallery({
  panels,
  height = 420,
  className,
}: {
  panels: GalleryPanel[];
  height?: number;
  className?: string;
}) {
  const [active, setActive] = useState(0);
  return (
    <div className={cn("flex w-full max-w-5xl flex-col gap-2 sm:flex-row", className)} style={{ height }}>
      {panels.map((p, i) => {
        const on = i === active;
        return (
          <button
            key={p.title}
            type="button"
            aria-pressed={on}
            aria-label={p.title}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className={cn(
              "relative min-h-12 overflow-hidden sm:min-h-0 sm:min-w-12 rounded-3xl text-left text-white transition-[flex-grow] duration-500 ease-[cubic-bezier(.3,.9,.3,1)] outline-none focus-visible:ring-4 focus-visible:ring-ring/40 motion-reduce:transition-none",
              on ? "grow-[5]" : "grow",
            )}
            style={{ flexBasis: 0, background: p.background ?? "#27272a" }}
          >
            {p.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt="" className={cn("absolute inset-0 size-full object-cover transition-transform duration-700", on ? "scale-100" : "scale-110")} />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <span
              className={cn(
                "absolute bottom-5 left-5 right-5 transition-all duration-500",
                on ? "translate-y-0 opacity-100 delay-200" : "translate-y-3 opacity-0",
              )}
            >
              {p.subtitle && <span className="block text-sm text-white/75">{p.subtitle}</span>}
              <span className="block text-2xl font-semibold whitespace-nowrap">{p.title}</span>
            </span>
            <span
              className={cn(
                "absolute bottom-3 left-5 text-sm font-semibold transition-opacity sm:bottom-5 sm:left-1/2 sm:-translate-x-1/2 sm:rotate-180 sm:[writing-mode:vertical-rl]",
                on ? "opacity-0" : "opacity-90",
              )}
            >
              {p.title}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default HoverExpandGallery;
