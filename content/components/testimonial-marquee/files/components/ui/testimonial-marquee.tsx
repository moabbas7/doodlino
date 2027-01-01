"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
}

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  { name: "Amara Okafor", role: "Design lead, Northwind", quote: "We replaced three internal kits with this. Our pages finally feel like one product." },
  { name: "Leo Brandt", role: "Founder, Peakline", quote: "Shipped our launch page in a weekend. The motion details get compliments every week." },
  { name: "Sana Mirza", role: "Frontend engineer, Lumen", quote: "Copy, paste, done. The code is clean enough that I actually kept it." },
  { name: "Diego Alvarez", role: "CTO, Orbitly", quote: "Accessibility was handled before we even asked. That never happens." },
  { name: "Hana Sato", role: "Product designer, Quanta", quote: "It looks custom, which is exactly what our clients pay for." },
  { name: "Noah Fischer", role: "Indie maker", quote: "The prompts are the secret weapon. My editor wires everything up for me." },
];

const GRADIENTS = [
  "from-rose-400 to-orange-300",
  "from-sky-400 to-indigo-400",
  "from-emerald-400 to-teal-300",
  "from-violet-400 to-fuchsia-400",
  "from-amber-400 to-yellow-300",
  "from-cyan-400 to-blue-400",
];

function Card({ t, i }: { t: Testimonial; i: number }) {
  return (
    <figure className="w-[300px] shrink-0 rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
        {Array.from({ length: 5 }, (_, k) => (
          <Star key={k} className="size-3.5 fill-current" />
        ))}
      </div>
      <blockquote className="mt-3 text-sm leading-relaxed">“{t.quote}”</blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-full bg-gradient-to-br text-xs font-semibold text-white",
            GRADIENTS[i % GRADIENTS.length],
          )}
        >
          {t.name
            .split(" ")
            .map((p) => p[0])
            .join("")}
        </span>
        <span>
          <span className="block text-sm font-medium">{t.name}</span>
          <span className="block text-xs text-muted-foreground">{t.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function Row({ items, reverse, duration }: { items: Testimonial[]; reverse?: boolean; duration: number }) {
  return (
    <div className="tm-row flex w-max gap-4" style={{ animationDuration: `${duration}s`, animationDirection: reverse ? "reverse" : "normal" }}>
      {[...items, ...items].map((t, i) => (
        <Card key={i} t={t} i={i % items.length} />
      ))}
    </div>
  );
}

export function TestimonialMarquee({
  testimonials = DEFAULT_TESTIMONIALS,
  duration = 40,
  className,
}: {
  testimonials?: Testimonial[];
  /** Seconds for one full loop. */
  duration?: number;
  className?: string;
}) {
  const half = Math.ceil(testimonials.length / 2);
  return (
    <div
      className={cn(
        "tm-root relative w-full space-y-4 overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]",
        className,
      )}
    >
      <style>{`
        @keyframes tm-scroll { to { transform: translateX(calc(-50% - .5rem)) } }
        .tm-row { animation: tm-scroll linear infinite }
        .tm-root:hover .tm-row { animation-play-state: paused }
        @media (prefers-reduced-motion: reduce) { .tm-row { animation: none } }
      `}</style>
      <Row items={testimonials.slice(0, half)} duration={duration} />
      <Row items={testimonials.slice(half)} duration={duration * 1.15} reverse />
    </div>
  );
}

export default TestimonialMarquee;
