"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BarChart3, Bell, Boxes, Check, Globe2, PlayCircle, ShieldCheck, Sparkles, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface HeroCta {
  label: string;
  href: string;
}

export interface OrbitLaunchHeroProps {
  badge?: string;
  /** Headline. Wrap a part in the `highlight` prop to tint it. */
  title?: string;
  highlight?: string;
  description?: string;
  primaryCta?: HeroCta;
  secondaryCta?: HeroCta;
  /** Small trust points under the buttons. */
  points?: string[];
  /** Replace the orbit illustration with your own visual. */
  visual?: ReactNode;
  className?: string;
}

const ORBIT_ICONS = [Globe2, ShieldCheck, Bell, BarChart3, Boxes, Zap];

function OrbitVisual() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]" aria-hidden>
      {[1, 0.72, 0.44].map((s, ring) => (
        <motion.div
          key={ring}
          className="absolute inset-0 m-auto rounded-full border border-border"
          style={{ width: `${s * 100}%`, height: `${s * 100}%` }}
          animate={reduce ? undefined : { rotate: ring % 2 ? -360 : 360 }}
          transition={{ duration: 40 + ring * 14, repeat: Infinity, ease: "linear" }}
        >
          {ORBIT_ICONS.filter((_, i) => i % 3 === ring).concat(ring === 0 ? [Sparkles] : []).map((Icon, i, arr) => {
            const a = (i / arr.length) * Math.PI * 2 + ring;
            return (
              <motion.span
                key={i}
                className="absolute flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-sm sm:size-11"
                style={{ left: `${50 + Math.cos(a) * 50}%`, top: `${50 + Math.sin(a) * 50}%`, x: "-50%", y: "-50%" }}
                animate={reduce ? undefined : { rotate: ring % 2 ? 360 : -360 }}
                transition={{ duration: 40 + ring * 14, repeat: Infinity, ease: "linear" }}
              >
                <Icon className="size-[18px] text-primary" />
              </motion.span>
            );
          })}
        </motion.div>
      ))}
      <div className="absolute inset-0 m-auto h-[30%] w-[30%] rounded-full bg-primary/20 blur-2xl" />
      <div className="absolute inset-0 m-auto flex h-[26%] w-[26%] flex-col items-center justify-center rounded-3xl border border-border bg-card shadow-xl">
        <span className="text-2xl font-semibold tracking-tight text-card-foreground sm:text-3xl">99.98%</span>
        <span className="text-[10px] font-medium text-muted-foreground sm:text-xs">uptime, 90 days</span>
      </div>
    </div>
  );
}

/** A two-column launch hero with clamp-scaled type, two CTAs, trust points and an orbiting icon illustration. */
export default function OrbitLaunchHero({
  badge = "New: edge functions in 32 regions",
  title = "Ship every service from one calm control plane",
  highlight = "one calm control plane",
  description = "Deploy, observe and roll back APIs, workers and cron jobs without stitching six tools together. Teams move from commit to production in under four minutes.",
  primaryCta = { label: "Start building free", href: "#signup" },
  secondaryCta = { label: "Watch the 3-min tour", href: "#tour" },
  points = ["No card required", "SOC 2 Type II", "Free up to 3 projects"],
  visual,
  className,
}: OrbitLaunchHeroProps) {
  const reduce = useReducedMotion();
  const idx = highlight ? title.indexOf(highlight) : -1;
  const fade = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <section className={cn("relative isolate w-full overflow-hidden bg-background text-foreground", className)}>
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-[480px] bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklab,var(--color-primary)_14%,transparent),transparent)]"
      />
      <div className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:py-24">
        <div className="flex flex-col items-start text-left">
          {badge && (
            <motion.a
              href={primaryCta.href}
              {...fade(0)}
              className="group inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-xs font-medium text-muted-foreground shadow-sm transition hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:text-sm"
            >
              <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">New</span>
              <span className="truncate">{badge.replace(/^New:\s*/, "")}</span>
              <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </motion.a>
          )}
          <h1
            className="mt-6 font-semibold tracking-tight text-balance [font-size:clamp(2.25rem,1.4rem+3.6vw,4.25rem)] [line-height:1.05]"
          >
            {idx >= 0 ? (
              <>
                {title.slice(0, idx)}
                <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">{highlight}</span>
                {title.slice(idx + highlight.length)}
              </>
            ) : (
              title
            )}
          </h1>
          <motion.p
            {...fade(0.12)}
            className="mt-5 max-w-xl text-pretty text-muted-foreground [font-size:clamp(1rem,0.92rem+0.4vw,1.2rem)]"
          >
            {description}
          </motion.p>
          <motion.div {...fade(0.18)} className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a
              href={primaryCta.href}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              {primaryCta.label}
              <ArrowRight className="size-4" aria-hidden />
            </a>
            <a
              href={secondaryCta.href}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-medium transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              <PlayCircle className="size-4" aria-hidden />
              {secondaryCta.label}
            </a>
          </motion.div>
          {points.length > 0 && (
            <motion.ul {...fade(0.24)} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {points.map((p) => (
                <li key={p} className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-primary" aria-hidden />
                  {p}
                </li>
              ))}
            </motion.ul>
          )}
        </div>
        <div className="w-full">{visual ?? <OrbitVisual />}</div>
      </div>
    </section>
  );
}
