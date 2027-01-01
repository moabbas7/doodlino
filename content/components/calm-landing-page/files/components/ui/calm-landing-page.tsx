"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

export interface CalmLandingConfig {
  brand: string;
  nav: { label: string; href: string }[];
  hero: { eyebrow?: string; title: string; subtitle: string; image: string; imageAlt: string; cta: { label: string; href: string } };
  practices: { title: string; text: string }[];
  quote: { text: string; by: string };
  footer: { note: string; links: { label: string; href: string }[] };
}

export interface CalmLandingPageProps {
  config: CalmLandingConfig;
  className?: string;
}

/** Words fade up one by one, slowly, like breathing. */
function SlowWords({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="inline-block"
          initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.1, delay: delay + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          {w}&nbsp;
        </motion.span>
      ))}
    </span>
  );
}

/**
 * A quiet, slow landing page built from small sections (header, hero, practices, quote, footer),
 * all driven by one config object. Words breathe in, the hero picture drifts with scroll.
 */
export default function CalmLandingPage({ config, className }: CalmLandingPageProps) {
  const hero = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const { brand, nav, hero: h, practices, quote, footer } = config;

  return (
    <div className={cn("w-full bg-[#f4f1ea] text-[#2b2a26] dark:bg-[#1b1a17] dark:text-[#ece8de]", className)}>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <a href="#" className="font-display text-lg tracking-tight">{brand}</a>
        <nav aria-label="Main">
          <ul className="flex gap-6 text-sm opacity-80">{nav.map((n) => <li key={n.href}><a href={n.href} className="hover:opacity-100 hover:underline underline-offset-4">{n.label}</a></li>)}</ul>
        </nav>
      </header>

      <section ref={hero} className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-20 pt-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          {h.eyebrow && <p className="text-xs uppercase tracking-[0.3em] opacity-60">{h.eyebrow}</p>}
          <h1 className="mt-4 font-display text-4xl font-light leading-[1.1] tracking-tight sm:text-6xl"><SlowWords text={h.title} /></h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed opacity-75"><SlowWords text={h.subtitle} delay={0.8} /></p>
          <motion.a
            href={h.cta.href}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 2 }}
            className="mt-8 inline-flex h-12 items-center rounded-full bg-[#2b2a26] px-7 text-sm text-[#f4f1ea] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2b2a26] focus-visible:ring-offset-2 dark:bg-[#ece8de] dark:text-[#1b1a17]"
          >
            {h.cta.label}
          </motion.a>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem]">
          <motion.img src={h.image} alt={h.imageAlt} style={{ y }} className="absolute inset-0 h-[118%] w-full object-cover" />
        </div>
      </section>

      <section aria-labelledby="calm-practices" className="mx-auto max-w-6xl px-6 py-16">
        <h2 id="calm-practices" className="sr-only">Practices</h2>
        <ul className="grid gap-px overflow-hidden rounded-3xl bg-current/10 sm:grid-cols-3">
          {practices.map((p, i) => (
            <motion.li
              key={p.title}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 1, delay: i * 0.2 }}
              className="bg-[#f4f1ea] p-8 dark:bg-[#1b1a17]"
            >
              <span className="font-display text-sm opacity-50">0{i + 1}</span>
              <h3 className="mt-6 font-display text-2xl font-light">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed opacity-70">{p.text}</p>
            </motion.li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <blockquote>
          <p className="font-display text-2xl font-light leading-snug sm:text-3xl">“{quote.text}”</p>
          <footer className="mt-6 text-sm opacity-60">{quote.by}</footer>
        </blockquote>
      </section>

      <footer className="border-t border-current/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm opacity-70">
          <p>{footer.note}</p>
          <ul className="flex gap-5">{footer.links.map((l) => <li key={l.href}><a href={l.href} className="hover:underline underline-offset-4">{l.label}</a></li>)}</ul>
        </div>
      </footer>
    </div>
  );
}
