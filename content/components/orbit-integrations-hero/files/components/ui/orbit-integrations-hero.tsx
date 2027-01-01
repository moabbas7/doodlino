"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface Integration {
  name: string;
  description: string;
  /** An image URL, or any element (an inline SVG) for the logo. */
  logo: string | ReactNode;
}

export interface OrbitIntegrationsHeroProps {
  title: string;
  subtitle?: string;
  /** Your own product's mark, shown in the middle. */
  center: ReactNode;
  integrations: Integration[];
  cta?: { label: string; href: string };
  className?: string;
}

/**
 * An integrations hero: partner logos orbit your mark on two rings. Hover or focus a logo
 * to pause the orbit and read what it does. Logos are also listed as text for screen readers.
 */
export default function OrbitIntegrationsHero({ title, subtitle, center, integrations, cta, className }: OrbitIntegrationsHeroProps) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const inner = integrations.slice(0, Math.ceil(integrations.length / 2));
  const outer = integrations.slice(inner.length);
  const paused = active !== null || reduce;

  const ring = (list: Integration[], offset: number, radius: number, duration: number, dir: 1 | -1) => (
    <motion.div
      className="absolute inset-0"
      animate={paused ? undefined : { rotate: 360 * dir }}
      transition={{ duration, repeat: Infinity, ease: "linear" }}
    >
      {list.map((it, j) => {
        const i = offset + j;
        const angle = (j / list.length) * Math.PI * 2;
        return (
          <div key={it.name} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + Math.cos(angle) * radius}%`, top: `${50 + Math.sin(angle) * radius}%` }}>
            <motion.button
              type="button"
              aria-label={`${it.name}: ${it.description}`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              animate={paused ? undefined : { rotate: -360 * dir }}
              transition={{ duration, repeat: Infinity, ease: "linear" }}
              className={cn("grid size-12 place-items-center overflow-hidden rounded-2xl border bg-card shadow-sm outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring sm:size-14", active === i && "scale-110 shadow-lg")}
            >
              {typeof it.logo === "string" ? <img src={it.logo} alt="" className="size-7 object-contain" /> : it.logo}
            </motion.button>
          </div>
        );
      })}
    </motion.div>
  );

  const shown = active !== null ? integrations[active] : null;

  return (
    <section className={cn("mx-auto grid w-full max-w-6xl items-center gap-12 overflow-hidden px-4 py-16 lg:grid-cols-2", className)}>
      <div>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-md text-lg text-muted-foreground text-pretty">{subtitle}</p>}
        <div className="mt-6 min-h-16" aria-live="polite">
          {shown ? (
            <p className="text-sm"><span className="font-semibold">{shown.name}</span> <span className="text-muted-foreground">— {shown.description}</span></p>
          ) : (
            <p className="text-sm text-muted-foreground">{integrations.length} integrations. Hover a logo to see what it does.</p>
          )}
        </div>
        {cta && <a href={cta.href} className="mt-2 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{cta.label}</a>}
        <ul className="sr-only">{integrations.map((i) => <li key={i.name}>{i.name}: {i.description}</li>)}</ul>
      </div>
      <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden={false}>
        <div className="absolute inset-[14%] rounded-full border border-dashed" aria-hidden="true" />
        <div className="absolute inset-0 rounded-full border border-dashed" aria-hidden="true" />
        <div className="absolute inset-[38%] grid place-items-center rounded-3xl bg-foreground text-background shadow-xl">{center}</div>
        <div className="absolute inset-[14%]">{ring(inner, 0, 50, 40, 1)}</div>
        <div className="absolute inset-0">{ring(outer, inner.length, 50, 60, -1)}</div>
      </div>
    </section>
  );
}
