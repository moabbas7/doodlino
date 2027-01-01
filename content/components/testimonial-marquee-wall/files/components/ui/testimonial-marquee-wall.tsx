"use client";

import { Pause, Play, Star } from "lucide-react";
import { useId, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface Testimonial {
  name: string;
  role: string;
  avatar?: string;
  quote: string;
  rating?: number;
}

export interface TestimonialMarqueeWallProps {
  title?: string;
  description?: string;
  testimonials?: Testimonial[];
  /** Seconds for one full loop of a row. Lower is faster. */
  duration?: number;
  /** Direction of the first row; the second row runs the other way. */
  direction?: "left" | "right";
  /** Number of rows (1 or 2). */
  rows?: 1 | 2;
  pauseOnHover?: boolean;
  className?: string;
}

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  { name: "Priya Raman", role: "Head of Growth, Fieldnote", avatar: "https://i.pravatar.cc/96?img=47", quote: "We replaced three tools with this in a week. Our onboarding emails finally feel like they come from a human.", rating: 5 },
  { name: "Marcus Oyelaran", role: "Founder, Tidepool", avatar: "https://i.pravatar.cc/96?img=12", quote: "Setup took twenty minutes. The first campaign paid for the whole year.", rating: 5 },
  { name: "Elena Sorokina", role: "Product Designer, Kiln", avatar: "https://i.pravatar.cc/96?img=32", quote: "The editor is the calmest piece of software I use all day. Nothing gets in the way.", rating: 5 },
  { name: "Daniel Park", role: "CTO, Ledgerly", avatar: "https://i.pravatar.cc/96?img=59", quote: "The API is boring in the best way. It does what the docs say, every single time.", rating: 4 },
  { name: "Sofia Martins", role: "Marketing Lead, Brightloop", avatar: "https://i.pravatar.cc/96?img=44", quote: "Open rates went from 21% to 38% after we switched. I did not expect that.", rating: 5 },
  { name: "Tom Achterberg", role: "Ops Manager, Haven Supply", avatar: "https://i.pravatar.cc/96?img=68", quote: "Support answered my question at 11pm on a Sunday, with a Loom. Who does that?", rating: 5 },
];

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className="flex w-72 shrink-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:w-80">
      {t.rating ? (
        <div className="flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} className={cn("size-4", i < (t.rating ?? 0) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} aria-hidden />
          ))}
        </div>
      ) : null}
      <blockquote className="text-sm leading-relaxed text-foreground/90">&ldquo;{t.quote}&rdquo;</blockquote>
      <figcaption className="mt-auto flex items-center gap-3">
        {t.avatar ? (
          <img src={t.avatar} alt="" width={40} height={40} className="size-10 rounded-full object-cover" loading="lazy" />
        ) : (
          <span className="grid size-10 place-items-center rounded-full bg-muted text-sm font-semibold text-muted-foreground" aria-hidden>
            {t.name.charAt(0)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{t.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{t.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function Row({ items, reverse, duration, paused, pauseOnHover }: { items: Testimonial[]; reverse: boolean; duration: number; paused: boolean; pauseOnHover: boolean }) {
  return (
    <div className={cn("tmw-row flex w-max", pauseOnHover && "tmw-hover")} data-paused={paused} style={{ "--tmw-duration": `${duration}s` } as CSSProperties}>
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          aria-hidden={copy === 1 || undefined}
          className={cn("tmw-track flex shrink-0 gap-4 pr-4", reverse && "tmw-reverse")}
        >
          {items.map((t) => (
            <li key={t.name}>
              <Card t={t} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/**
 * A testimonials section with one or two rows of quote cards scrolling in an endless loop.
 * Edges fade out, rows pause on hover, and a button pauses the motion for everyone.
 */
export default function TestimonialMarqueeWall({
  title = "Loved by teams who ship",
  description = "Over 4,000 companies send their product updates with us. Here is what a few of them say.",
  testimonials = DEFAULT_TESTIMONIALS,
  duration = 40,
  direction = "left",
  rows = 2,
  pauseOnHover = true,
  className,
}: TestimonialMarqueeWallProps) {
  const [paused, setPaused] = useState(false);
  const headingId = useId();
  const half = Math.ceil(testimonials.length / 2);
  const lists = rows === 2 ? [testimonials.slice(0, half), testimonials.slice(half)] : [testimonials];

  return (
    <section aria-labelledby={headingId} className={cn("relative w-full overflow-hidden py-16", className)}>
      <style>{`
        @keyframes tmw-scroll { from { transform: translateX(0); } to { transform: translateX(-100%); } }
        .tmw-track { animation: tmw-scroll var(--tmw-duration) linear infinite; }
        .tmw-reverse { animation-direction: reverse; }
        .tmw-row[data-paused="true"] .tmw-track, .tmw-hover:hover .tmw-track, .tmw-hover:focus-within .tmw-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .tmw-track { animation: none; } }
      `}</style>

      <div className="mx-auto max-w-2xl px-4 text-center">
        <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground">{description}</p>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
          {paused ? "Play" : "Pause"} scrolling
        </button>
      </div>

      <div
        className="mt-10 flex flex-col gap-4"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
        }}
      >
        {lists.map((items, i) => (
          <Row
            key={i}
            items={items}
            reverse={(direction === "right") !== (i === 1)}
            duration={duration}
            paused={paused}
            pauseOnHover={pauseOnHover}
          />
        ))}
      </div>
    </section>
  );
}
