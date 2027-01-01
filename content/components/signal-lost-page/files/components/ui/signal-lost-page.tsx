"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SignalLostLink {
  label: string;
  description: string;
  href: string;
}

export interface SignalLostPageProps {
  code?: string;
  title?: string;
  message?: string;
  homeHref?: string;
  homeLabel?: string;
  /** Show a "Go back" button that calls history.back(). */
  showBack?: boolean;
  /** Helpful places to go next. */
  links?: SignalLostLink[];
  className?: string;
}

const DEFAULT_LINKS: SignalLostLink[] = [
  { label: "Documentation", description: "Guides, API reference and examples", href: "#docs" },
  { label: "Status", description: "All systems operational", href: "#status" },
  { label: "Support", description: "Talk to a human, usually within 2 hours", href: "#support" },
];

const STARS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 61) % 100,
  y: (i * 37 + 11) % 100,
  s: 1 + (i % 3),
  d: 2 + (i % 5),
}));

function Satellite({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative mx-auto aspect-square w-52 sm:w-64" aria-hidden>
      {/* orbit rings */}
      <div className="absolute inset-0 rounded-full border border-dashed border-border" />
      <div className="absolute inset-8 rounded-full border border-border/70" />
      {/* planet */}
      <div className="absolute inset-[30%] rounded-full bg-gradient-to-br from-primary/25 via-primary/10 to-transparent shadow-[inset_-10px_-14px_30px_rgba(0,0,0,0.15)] ring-1 ring-border" />
      {/* broken signal arcs */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full text-primary">
        {[25, 31, 37].map((r, i) => (
          <motion.path
            key={r}
            d={`M ${50 - r * 0.7} ${50 - r * 0.7} A ${r} ${r} 0 0 1 ${50 + r * 0.7} ${50 - r * 0.7}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeDasharray="6 5"
            initial={{ opacity: 0.15 }}
            animate={reduce ? { opacity: 0.4 } : { opacity: [0.1, 0.8, 0.1] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.35, ease: "easeInOut" }}
          />
        ))}
      </svg>
      {/* orbiting satellite */}
      <motion.div
        className="absolute inset-0"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <motion.div
            animate={reduce ? undefined : { rotate: [-8, 8, -8] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="flex items-center gap-1"
          >
            <span className="h-3 w-6 rounded-sm border border-border bg-[repeating-linear-gradient(90deg,var(--color-muted)_0_3px,var(--color-border)_3px_4px)]" />
            <span className="grid size-6 place-items-center rounded-md border border-border bg-card shadow-sm">
              <span className="size-1.5 rounded-full bg-destructive" />
            </span>
            <span className="h-3 w-6 rounded-sm border border-border bg-[repeating-linear-gradient(90deg,var(--color-muted)_0_3px,var(--color-border)_3px_4px)]" />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

/** A full-page 404 with an orbiting satellite that has lost its signal, clear copy and helpful next steps. */
export default function SignalLostPage({
  code = "404",
  title = "We lost the signal to this page",
  message = "The link may be broken, or the page may have moved to a new address. Check the URL, or head back to somewhere familiar.",
  homeHref = "/",
  homeLabel = "Go home",
  showBack = true,
  links = DEFAULT_LINKS,
  className,
}: SignalLostPageProps) {
  const reduce = useReducedMotion() ?? false;

  return (
    <main
      className={cn(
        "relative isolate flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-background px-5 py-16 text-foreground",
        className,
      )}
    >
      {/* starfield */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        {STARS.map((s, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-foreground/40"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s }}
            animate={reduce ? undefined : { opacity: [0.15, 0.8, 0.15] }}
            transition={{ duration: s.d, repeat: Infinity, delay: (i % 7) * 0.3 }}
          />
        ))}
        <div className="absolute top-1/3 left-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="w-full max-w-2xl text-center">
        <Satellite reduce={reduce} />

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground"
        >
          <span className="size-1.5 rounded-full bg-destructive" aria-hidden />
          Error {code}
        </motion.p>

        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="mt-5 text-[clamp(1.9rem,5vw,3.25rem)] leading-[1.08] font-semibold tracking-tight text-balance"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="mx-auto mt-4 max-w-lg text-pretty text-muted-foreground sm:text-lg"
        >
          {message}
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <a
            href={homeHref}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto"
          >
            <Home className="size-4" aria-hidden />
            {homeLabel}
          </a>
          {showBack && (
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-medium outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Go back
            </button>
          )}
        </motion.div>

        {links.length > 0 && (
          <nav aria-label="Helpful links" className="mt-12">
            <ul className="grid gap-3 text-left sm:grid-cols-3">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-card/70 p-4 outline-none backdrop-blur transition hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex items-center justify-between text-sm font-medium">
                      {l.label}
                      <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden />
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">{l.description}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </main>
  );
}
