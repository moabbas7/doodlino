"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface HeroLink {
  label: string;
  href: string;
}

export interface MidnightGridHeroProps {
  badge?: string;
  /** Headline; `highlight` is drawn in the gradient. */
  title: string;
  highlight?: string;
  description: string;
  primary: HeroLink;
  secondary?: HeroLink;
  /** Optional picture shown in a framed window under the copy. */
  image?: { src: string; alt: string };
  footnote?: ReactNode;
  className?: string;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** A dark hero with a fading line grid, a soft violet glow and a framed product shot that rises in last. */
export default function MidnightGridHero({ badge, title, highlight, description, primary, secondary, image, footnote, className }: MidnightGridHeroProps) {
  const reduce = useReducedMotion();
  const rise = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.8, ease: EASE, delay: 0.1 + i * 0.09 },
  });

  return (
    <section className={cn("relative isolate overflow-hidden bg-[#07070b] px-6 pb-16 pt-20 text-white sm:pt-28", className)}>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, black 30%, transparent 75%)",
        }}
      />
      <div aria-hidden="true" className="absolute left-1/2 top-[-12rem] -z-10 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.45),rgba(59,130,246,0.15),transparent)] blur-2xl" />

      <div className="mx-auto max-w-3xl text-center">
        {badge && (
          <motion.p {...rise(0)} className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-white/80 backdrop-blur">
            <span className="size-1.5 rounded-full bg-violet-400 shadow-[0_0_10px_2px_rgba(167,139,250,0.7)]" />
            {badge}
          </motion.p>
        )}
        <motion.h1 {...rise(1)} className="mt-6 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
          {title}{" "}
          {highlight && <span className="bg-gradient-to-r from-violet-300 via-fuchsia-200 to-sky-300 bg-clip-text text-transparent">{highlight}</span>}
        </motion.h1>
        <motion.p {...rise(2)} className="mx-auto mt-5 max-w-xl text-pretty text-base text-white/65 sm:text-lg">
          {description}
        </motion.p>
        <motion.div {...rise(3)} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href={primary.href} className="group inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-neutral-950 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">
            {primary.label}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
          {secondary && (
            <a href={secondary.href} className="inline-flex h-11 items-center rounded-full border border-white/15 bg-white/5 px-6 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">
              {secondary.label}
            </a>
          )}
        </motion.div>
        {footnote && <motion.div {...rise(4)} className="mt-5 text-xs text-white/45">{footnote}</motion.div>}
      </div>

      {image && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40, rotateX: 18 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.55 }}
          style={{ transformPerspective: 1200 }}
          className="relative mx-auto mt-14 max-w-5xl rounded-2xl border border-white/10 bg-white/[0.04] p-2 shadow-[0_40px_120px_-30px_rgba(139,92,246,0.45)]"
        >
          <div aria-hidden="true" className="absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-violet-300/70 to-transparent" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.src} alt={image.alt} className="aspect-[16/9] w-full rounded-xl object-cover" />
        </motion.div>
      )}
    </section>
  );
}
