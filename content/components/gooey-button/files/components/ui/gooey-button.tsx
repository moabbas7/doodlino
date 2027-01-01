"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

const DROPS = [0, 90, 30, 120, 60];

/** Drops rise from below on hover or focus and melt together until the whole button is filled. */
export default function GooeyButton({ children = "Submit", className, type = "button", ...props }: ComponentProps<"button">) {
  const goo = `goo-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <button
      type={type}
      className={cn(
        "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-foreground px-9 text-base font-semibold text-foreground outline-none",
        "transition-colors delay-100 duration-300 hover:text-background focus-visible:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {/* The blur and the hard alpha step together make neighbouring drops flow into one shape. */}
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={goo}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter>
      </svg>
      <span aria-hidden="true" className="absolute -inset-3 -z-10" style={{ filter: `url(#${goo})` }}>
        {DROPS.map((delay, i) => (
          <span
            key={i}
            className="absolute top-1/2 aspect-square w-[24%] -translate-x-1/2 translate-y-[130%] rounded-full bg-foreground transition-[translate,scale] duration-500 ease-out group-hover:-translate-y-1/2 group-hover:scale-[2] group-focus-visible:-translate-y-1/2 group-focus-visible:scale-[2] motion-reduce:transition-none"
            style={{ left: `${i * 20 + 10}%`, transitionDelay: `${delay}ms` }}
          />
        ))}
      </span>
      {children}
    </button>
  );
}
