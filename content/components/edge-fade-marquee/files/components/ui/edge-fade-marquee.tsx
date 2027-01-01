"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EdgeFadeMarqueeProps {
  children: ReactNode;
  /** Seconds for one full loop. */
  duration?: number;
  direction?: "left" | "right" | "up" | "down";
  pauseOnHover?: boolean;
  /** Width of the faded edges, in px. */
  fade?: number;
  /** Space between items, in px. */
  gap?: number;
  /** Accessible name for the strip. */
  label?: string;
  className?: string;
}

/**
 * A seamless loop of any content: text, logos, cards, images or video. The copy that closes the loop is
 * hidden from screen readers, the edges fade out, hover (or focus inside) pauses it, and reduced motion
 * turns it into a scrollable row.
 */
export default function EdgeFadeMarquee({ children, duration = 30, direction = "left", pauseOnHover = true, fade = 64, gap = 16, label = "Scrolling content", className }: EdgeFadeMarqueeProps) {
  const id = useId().replace(/:/g, "");
  const vertical = direction === "up" || direction === "down";
  const reverse = direction === "right" || direction === "down";
  const mask = vertical
    ? `linear-gradient(to bottom, transparent, #000 ${fade}px, #000 calc(100% - ${fade}px), transparent)`
    : `linear-gradient(to right, transparent, #000 ${fade}px, #000 calc(100% - ${fade}px), transparent)`;
  const style = { maskImage: mask, WebkitMaskImage: mask, "--efm-gap": `${gap}px` } as CSSProperties;
  const axis = vertical ? "Y" : "X";

  return (
    <section aria-label={label} className={cn(`efm-${id} group relative flex overflow-hidden`, vertical ? "h-full flex-col" : "w-full", className)} style={style}>
      <style>{`
        @keyframes efm-${id} { from { transform: translate${axis}(0) } to { transform: translate${axis}(-100%) } }
        .efm-${id} .efm-track { animation: efm-${id} ${duration}s linear infinite ${reverse ? "reverse" : "normal"}; }
        ${pauseOnHover ? `.efm-${id}:hover .efm-track, .efm-${id}:focus-within .efm-track { animation-play-state: paused; }` : ""}
        @media (prefers-reduced-motion: reduce) {
          .efm-${id} { overflow: auto; }
          .efm-${id} .efm-track { animation: none; }
          .efm-${id} .efm-copy { display: none; }
        }
      `}</style>
      {[0, 1].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy === 1 || undefined}
          inert={copy === 1 || undefined}
          className={cn("efm-track flex shrink-0 items-center gap-[var(--efm-gap)]", vertical ? "flex-col pb-[var(--efm-gap)]" : "pr-[var(--efm-gap)]", copy === 1 && "efm-copy")}
        >
          {children}
        </div>
      ))}
    </section>
  );
}
