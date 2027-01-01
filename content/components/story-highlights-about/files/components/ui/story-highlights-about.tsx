"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { ArrowUpRight, Award, Globe2, HeartHandshake, Lightbulb, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AboutHighlight {
  icon?: LucideIcon;
  title: string;
  description: string;
}

export interface AboutStat {
  value: string;
  label: string;
}

export interface StoryHighlightsAboutProps {
  eyebrow?: string;
  title?: string;
  story?: string[];
  image?: { src: string; alt: string };
  secondaryImage?: { src: string; alt: string };
  badge?: AboutStat;
  highlights?: AboutHighlight[];
  stats?: AboutStat[];
  cta?: { label: string; href: string };
  className?: string;
}

const DEFAULT_HIGHLIGHTS: AboutHighlight[] = [
  { icon: Lightbulb, title: "Strategy first", description: "Every project starts with research, so we build what your customers actually need." },
  { icon: HeartHandshake, title: "One small team", description: "You work with the same senior designers and engineers from kickoff to launch." },
  { icon: Globe2, title: "Built for scale", description: "Accessible, fast and tested products that hold up in 30+ markets." },
  { icon: Award, title: "Proven results", description: "Our clients see a median 2.4x lift in conversion within six months." },
];

const DEFAULT_STATS: AboutStat[] = [
  { value: "140+", label: "products launched" },
  { value: "32", label: "people across 4 studios" },
  { value: "96%", label: "clients who return" },
];

/** An about section with a layered image collage, company story, highlight cards and stats that animate in on scroll. */
export default function StoryHighlightsAbout({
  eyebrow = "About Fieldnote Studio",
  title = "We design and build digital products people love to use",
  story = [
    "Fieldnote started in 2014 as three friends in a shared office in Lisbon, helping local shops sell online. Ten years later we partner with startups and global brands to shape products from first sketch to scale.",
    "We believe the best work comes from small, senior teams that stay close to real users. That is why we keep our studios small and our clients few.",
  ],
  image = { src: "https://picsum.photos/seed/studio-team/900/1100", alt: "The Fieldnote team reviewing designs at a large table" },
  secondaryImage = { src: "https://picsum.photos/seed/sketchbook/600/600", alt: "Sketches and sticky notes from a workshop" },
  badge = { value: "10+", label: "years of craft" },
  highlights = DEFAULT_HIGHLIGHTS,
  stats = DEFAULT_STATS,
  cta = { label: "Meet the team", href: "#team" },
  className,
}: StoryHighlightsAboutProps) {
  const reduce = useReducedMotion();

  const container: Variants = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.08 } } };
  const item: Variants = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.3 } } }
    : { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } };

  return (
    <section className={cn("w-full bg-background px-4 py-20 text-foreground sm:px-6 lg:py-28", className)}>
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <motion.div
          className="relative mx-auto w-full max-w-md lg:max-w-none"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: -32 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative overflow-hidden rounded-3xl border border-border shadow-xl shadow-black/10">
            <img src={image.src} alt={image.alt} width={900} height={1100} className="aspect-[4/5] w-full object-cover" />
          </div>
          {secondaryImage && (
            <motion.div
              className="absolute -right-3 -bottom-8 w-2/5 overflow-hidden rounded-2xl border-4 border-background shadow-xl sm:-right-8"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30, rotate: 6 }}
              whileInView={{ opacity: 1, y: 0, rotate: 3 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={secondaryImage.src} alt={secondaryImage.alt} width={600} height={600} className="aspect-square w-full object-cover" />
            </motion.div>
          )}
          {badge && (
            <motion.div
              className="absolute top-6 -left-3 rounded-2xl border border-border bg-card/90 px-4 py-3 text-card-foreground shadow-lg backdrop-blur sm:-left-6"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.4 }}
            >
              <p className="text-2xl font-semibold tracking-tight">{badge.value}</p>
              <p className="text-xs text-muted-foreground">{badge.label}</p>
            </motion.div>
          )}
        </motion.div>

        <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
          <motion.p variants={item} className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
            {eyebrow}
          </motion.p>
          <motion.h2 variants={item} className="mt-3 text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.1] font-semibold tracking-tight text-balance">
            {title}
          </motion.h2>
          {story.map((p) => (
            <motion.p key={p} variants={item} className="mt-5 text-pretty leading-relaxed text-muted-foreground">
              {p}
            </motion.p>
          ))}

          <motion.ul variants={container} className="mt-8 grid gap-3 sm:grid-cols-2">
            {highlights.map((h) => {
              const Icon = h.icon ?? Lightbulb;
              return (
                <motion.li
                  key={h.title}
                  variants={item}
                  className="group rounded-2xl border border-border bg-card p-4 text-card-foreground transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-muted text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold">{h.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{h.description}</p>
                </motion.li>
              );
            })}
          </motion.ul>

          {stats.length > 0 && (
            <motion.dl variants={item} className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-xs text-muted-foreground sm:text-sm">{s.label}</dt>
                  <dd className="text-2xl font-semibold tracking-tight sm:text-3xl">{s.value}</dd>
                </div>
              ))}
            </motion.dl>
          )}

          {cta && (
            <motion.div variants={item} className="mt-8">
              <a
                href={cta.href}
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {cta.label}
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </a>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
