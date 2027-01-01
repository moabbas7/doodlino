"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, AtSign, Briefcase, Code2, Globe } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export type SocialKind = "linkedin" | "github" | "website" | "email";

export interface RosterMember {
  name: string;
  role: string;
  photo: string;
  socials?: { kind: SocialKind; href: string }[];
}

export interface SpotlightCollabRosterProps {
  eyebrow?: string;
  /** First line of the big call to action. */
  headline?: string;
  /** Second line, revealed with the hover effect. */
  hoverHeadline?: string;
  ctaHref?: string;
  availability?: string;
  members?: RosterMember[];
  className?: string;
}

const DEFAULT_MEMBERS: RosterMember[] = [
  {
    name: "Mara Ellison",
    role: "Design Director",
    photo: "https://i.pravatar.cc/400?img=47",
    socials: [
      { kind: "linkedin", href: "#" },
      { kind: "website", href: "#" },
    ],
  },
  {
    name: "Jonah Okafor",
    role: "Lead Engineer",
    photo: "https://i.pravatar.cc/400?img=12",
    socials: [
      { kind: "github", href: "#" },
      { kind: "linkedin", href: "#" },
    ],
  },
  {
    name: "Priya Raman",
    role: "Product Strategist",
    photo: "https://i.pravatar.cc/400?img=45",
    socials: [
      { kind: "linkedin", href: "#" },
      { kind: "email", href: "#" },
    ],
  },
  {
    name: "Theo Lindqvist",
    role: "Motion Designer",
    photo: "https://i.pravatar.cc/400?img=59",
    socials: [
      { kind: "website", href: "#" },
      { kind: "github", href: "#" },
    ],
  },
];

const ICONS = { linkedin: Briefcase, github: Code2, website: Globe, email: AtSign } as const;
const LABELS = { linkedin: "LinkedIn", github: "GitHub", website: "Website", email: "Email" } as const;

/** A minimal "Let's work together" section: a giant swapping headline link plus a hover-reveal team grid. */
export default function SpotlightCollabRoster({
  eyebrow = "Available for new projects",
  headline = "Let's work",
  hoverHeadline = "together",
  ctaHref = "#contact",
  availability = "Booking from March, two slots left",
  members = DEFAULT_MEMBERS,
  className,
}: SpotlightCollabRosterProps) {
  const reduce = useReducedMotion();
  const [hot, setHot] = useState(false);

  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24", className)}>
      <div className="flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60 motion-reduce:animate-none" />
            <span className="relative size-2 rounded-full bg-emerald-500" />
          </span>
          {eyebrow}
        </span>

        <a
          href={ctaHref}
          onMouseEnter={() => setHot(true)}
          onMouseLeave={() => setHot(false)}
          onFocus={() => setHot(true)}
          onBlur={() => setHot(false)}
          className="group mt-8 block rounded-3xl px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`${headline} ${hoverHeadline}`}
        >
          <span className="block text-[clamp(2.6rem,9vw,7rem)] leading-[0.95] font-semibold tracking-tighter text-foreground">
            {headline}
          </span>
          <span className="relative mt-1 flex items-center justify-center gap-3 overflow-hidden text-[clamp(2.6rem,9vw,7rem)] leading-[1.05] font-semibold tracking-tighter">
            <motion.span
              className="block text-muted-foreground/40"
              animate={reduce ? {} : { y: hot ? "-110%" : "0%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {hoverHeadline}
            </motion.span>
            <motion.span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center gap-3 text-foreground"
              initial={false}
              animate={reduce ? { opacity: hot ? 1 : 0 } : { y: hot ? "0%" : "110%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {hoverHeadline}
              <span className="grid size-[0.8em] place-items-center rounded-full bg-primary text-primary-foreground">
                <ArrowUpRight className="size-[0.5em]" strokeWidth={2.5} />
              </span>
            </motion.span>
          </span>
        </a>
        <p className="mt-6 text-sm text-muted-foreground">{availability}</p>
      </div>

      <ul className="mt-16 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
        {members.map((m, i) => (
          <motion.li
            key={m.name}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            className="group/card relative overflow-hidden rounded-3xl border border-border bg-card focus-within:ring-2 focus-within:ring-ring"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-muted">
              <img
                src={m.photo}
                alt={`Portrait of ${m.name}`}
                width={400}
                height={500}
                loading="lazy"
                className="size-full object-cover grayscale transition duration-500 group-focus-within/card:scale-105 group-focus-within/card:grayscale-0 group-hover/card:scale-105 group-hover/card:grayscale-0 motion-reduce:transition-none"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity duration-300 group-focus-within/card:opacity-100 group-hover/card:opacity-100" />
              {m.socials && m.socials.length > 0 && (
                <ul className="absolute inset-x-0 bottom-3 flex justify-center gap-2 transition duration-300 sm:translate-y-3 sm:opacity-0 sm:group-focus-within/card:translate-y-0 sm:group-focus-within/card:opacity-100 sm:group-hover/card:translate-y-0 sm:group-hover/card:opacity-100">
                  {m.socials.map((s) => {
                    const Icon = ICONS[s.kind];
                    return (
                      <li key={s.kind}>
                        <a
                          href={s.href}
                          aria-label={`${m.name} on ${LABELS[s.kind]}`}
                          className="grid size-9 place-items-center rounded-full bg-white/90 text-neutral-900 shadow-sm backdrop-blur transition hover:bg-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          <Icon className="size-4" aria-hidden />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-card-foreground">{m.name}</h3>
                <p className="truncate text-xs text-muted-foreground">{m.role}</p>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
