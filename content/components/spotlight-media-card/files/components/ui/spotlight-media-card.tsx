"use client";

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SpotlightMediaCardProps {
  /** Card heading. */
  title?: string;
  /** Short supporting copy under the title. */
  description?: string;
  /** Small label above the title, e.g. a category. */
  eyebrow?: string;
  /** Optional badge pinned to the media corner, e.g. "New". */
  badge?: string;
  /** Media image url. Leave empty for a text-only card. */
  image?: string;
  imageAlt?: string;
  /** Makes the whole card a link (the title becomes the link target). */
  href?: string;
  /** Extra body content rendered under the description. */
  children?: ReactNode;
  /** Footer content, e.g. author, stats or buttons. */
  footer?: ReactNode;
  /** Actions shown on the right side of the footer. Buttons stay clickable above the card link. */
  actions?: ReactNode;
  /** Media aspect ratio. */
  aspect?: "video" | "square" | "wide";
  className?: string;
}

const ASPECT = {
  video: "aspect-video",
  square: "aspect-square",
  wide: "aspect-[21/9]",
} as const;

/**
 * A content card with media, header, body and footer. A soft spotlight follows the pointer,
 * the media zooms gently and the card lifts on hover or keyboard focus.
 */
export default function SpotlightMediaCard({
  title = "Designing calm interfaces for busy teams",
  description = "How we cut our dashboard down to five numbers and doubled weekly active use in a single quarter.",
  eyebrow = "Case study",
  badge,
  image = "https://picsum.photos/seed/calm/800/450",
  imageAlt = "",
  href,
  children,
  footer,
  actions,
  aspect = "video",
  className,
}: SpotlightMediaCardProps) {
  const ref = useRef<HTMLElement>(null);

  function onPointerMove(e: PointerEvent<HTMLElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
  }

  const hasFooter = Boolean(footer || actions);

  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      style={{ "--spot-x": "50%", "--spot-y": "0px" } as CSSProperties}
      className={cn(
        "group/card relative isolate flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
        "transition-[transform,box-shadow,border-color] duration-300 ease-out motion-reduce:transition-none",
        "hover:-translate-y-1 hover:border-foreground/20 hover:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.35)] motion-reduce:hover:translate-y-0",
        "focus-within:-translate-y-1 focus-within:border-foreground/25 motion-reduce:focus-within:translate-y-0",
        "dark:hover:shadow-[0_20px_50px_-24px_rgba(255,255,255,0.12)]",
        className,
      )}
    >
      {/* pointer spotlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        style={{
          background:
            "radial-gradient(360px circle at var(--spot-x) var(--spot-y), color-mix(in oklab, var(--foreground) 9%, transparent), transparent 60%)",
        }}
      />

      {image && (
        <div className={cn("relative overflow-hidden border-b border-border bg-muted", ASPECT[aspect])}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt={imageAlt}
            width={800}
            height={450}
            loading="lazy"
            className="size-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
          />
          {badge && (
            <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
              {badge}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {eyebrow && (
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{eyebrow}</p>
            )}
            <h3 className="mt-1.5 text-lg leading-snug font-semibold tracking-tight text-balance">
              {href ? (
                <a
                  href={href}
                  className="rounded-sm outline-none after:absolute after:inset-0 after:z-20 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                  {title}
                </a>
              ) : (
                title
              )}
            </h3>
          </div>
          {href && (
            <span
              aria-hidden
              className="mt-1 grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-all duration-300 group-hover/card:rotate-45 group-hover/card:bg-foreground group-hover/card:text-background motion-reduce:group-hover/card:rotate-0"
            >
              <ArrowUpRight className="size-4" />
            </span>
          )}
        </header>

        {description && <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{description}</p>}
        {children && <div className="mt-2 text-sm">{children}</div>}
      </div>

      {hasFooter && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">
          <div className="min-w-0 text-sm text-muted-foreground">{footer}</div>
          {actions && <div className="relative z-30 flex items-center gap-2">{actions}</div>}
        </footer>
      )}
    </article>
  );
}
