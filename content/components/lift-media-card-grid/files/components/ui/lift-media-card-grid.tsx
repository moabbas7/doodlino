"use client";

import { ArrowUpRight, Bookmark, Clock } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface LiftMediaCardProps {
  title: string;
  description?: string;
  href?: string;
  media?: { src: string; alt: string };
  tag?: string;
  meta?: { author: string; avatar?: string; readTime?: string };
  actionLabel?: string;
  /** Show a bookmark toggle in the media corner. */
  bookmarkable?: boolean;
  defaultBookmarked?: boolean;
  onBookmarkChange?: (bookmarked: boolean) => void;
  /** Extra content under the description. */
  children?: ReactNode;
  className?: string;
}

/** A single card: media that zooms on hover, tag, title, description, author meta and actions. The whole card is one link. */
export function LiftMediaCard({
  title,
  description,
  href = "#",
  media,
  tag,
  meta,
  actionLabel = "Read article",
  bookmarkable = true,
  defaultBookmarked = false,
  onBookmarkChange,
  children,
  className,
}: LiftMediaCardProps) {
  const [saved, setSaved] = useState(defaultBookmarked);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-[transform,box-shadow,border-color] duration-300 ease-out",
        "hover:-translate-y-1 hover:border-foreground/15 hover:shadow-xl hover:shadow-black/10 focus-within:-translate-y-1 focus-within:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      {media && (
        <div className="relative overflow-hidden bg-muted">
          <img
            src={media.src}
            alt={media.alt}
            width={800}
            height={500}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          {tag && (
            <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur">
              {tag}
            </span>
          )}
          {bookmarkable && (
            <button
              type="button"
              aria-label={saved ? `Remove "${title}" from saved` : `Save "${title}"`}
              aria-pressed={saved}
              onClick={() => {
                const next = !saved;
                setSaved(next);
                onBookmarkChange?.(next);
              }}
              className={cn(
                "absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur transition-transform outline-none hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring active:scale-95",
              )}
            >
              <Bookmark className={cn("size-4", saved && "fill-current")} aria-hidden />
            </button>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        {!media && tag && <span className="mb-3 w-fit rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{tag}</span>}
        <h3 className="text-lg leading-snug font-semibold tracking-tight text-balance">
          <a
            href={href}
            className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {title}
          </a>
        </h3>
        {description && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{description}</p>}
        {children && <div className="mt-3">{children}</div>}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          {meta ? (
            <div className="flex min-w-0 items-center gap-2.5">
              {meta.avatar && (
                <img src={meta.avatar} alt="" width={32} height={32} className="size-8 shrink-0 rounded-full border border-border object-cover" />
              )}
              <div className="min-w-0 text-xs">
                <p className="truncate font-medium text-foreground">{meta.author}</p>
                {meta.readTime && (
                  <p className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="size-3" aria-hidden />
                    {meta.readTime}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <span />
          )}
          <span aria-hidden className="flex shrink-0 items-center gap-1 text-sm font-medium text-foreground">
            <span className="hidden sm:inline">{actionLabel}</span>
            <span className="grid size-8 place-items-center rounded-full border border-border transition-colors duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}

export interface LiftMediaCardGridProps {
  title?: string;
  subtitle?: string;
  items?: LiftMediaCardProps[];
  className?: string;
}

const DEFAULT_ITEMS: LiftMediaCardProps[] = [
  {
    title: "Designing calm interfaces for busy teams",
    description: "Why fewer choices, softer contrast and honest empty states make people trust your product more.",
    media: { src: "https://picsum.photos/seed/calm-desk/800/500", alt: "A tidy desk with a laptop and a notebook" },
    tag: "Design",
    meta: { author: "Maya Okafor", avatar: "https://i.pravatar.cc/64?img=47", readTime: "7 min read" },
  },
  {
    title: "From 41 to 19 seconds: rebuilding checkout",
    description: "The three experiments that halved our checkout time, and the one that made it worse before it got better.",
    media: { src: "https://picsum.photos/seed/checkout/800/500", alt: "A phone showing a payment screen" },
    tag: "Case study",
    meta: { author: "Daniel Reyes", avatar: "https://i.pravatar.cc/64?img=12", readTime: "11 min read" },
    defaultBookmarked: true,
  },
  {
    title: "A field guide to accessible color",
    description: "Practical contrast rules, palette checks and the tools we use every day to ship readable UI in light and dark mode.",
    media: { src: "https://picsum.photos/seed/palette/800/500", alt: "Paint swatches laid out in a grid" },
    tag: "Accessibility",
    meta: { author: "Priya Nair", avatar: "https://i.pravatar.cc/64?img=32", readTime: "5 min read" },
  },
];

/** A responsive grid of lift-on-hover media cards with a heading. */
export default function LiftMediaCardGrid({
  title = "From the journal",
  subtitle = "Notes on design, engineering and shipping products people enjoy.",
  items = DEFAULT_ITEMS,
  className,
}: LiftMediaCardGridProps) {
  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-12 sm:px-6", className)}>
      {(title || subtitle) && (
        <header className="mb-8 max-w-2xl">
          {title && <h2 className="text-[clamp(1.6rem,3vw,2.25rem)] leading-tight font-semibold tracking-tight">{title}</h2>}
          {subtitle && <p className="mt-2 text-pretty text-muted-foreground">{subtitle}</p>}
        </header>
      )}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.title}>
            <LiftMediaCard {...item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
