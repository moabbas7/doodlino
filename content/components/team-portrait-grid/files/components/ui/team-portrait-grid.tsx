"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type SocialKind = "x" | "linkedin" | "github" | "dribbble" | "website";

export interface TeamMember {
  name: string;
  role: string;
  photo: string;
  bio?: string;
  socials?: { kind: SocialKind; href: string }[];
}

export interface TeamPortraitGridProps {
  eyebrow?: string;
  title: string;
  intro?: string;
  members: TeamMember[];
  className?: string;
}

const LABEL: Record<SocialKind, string> = { x: "X", linkedin: "LinkedIn", github: "GitHub", dribbble: "Dribbble", website: "Website" };

function SocialGlyph({ kind }: { kind: SocialKind }) {
  const common = { className: "size-4", "aria-hidden": true, fill: "currentColor", viewBox: "0 0 24 24" } as const;
  switch (kind) {
    case "x":
      return <svg {...common}><path d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.9L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" /></svg>;
    case "linkedin":
      return <svg {...common}><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm7 0h3.8v1.6h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.89 1.28-1.89 2.6V21h-4V9.75Z" /></svg>;
    case "github":
      return <svg {...common}><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg>;
    case "dribbble":
      return <svg {...common}><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.6 4.6a8.5 8.5 0 0 1 1.9 5.3c-2.8-.6-5.3-.5-7.5.1-.2-.5-.4-1-.7-1.5 2.4-1 4.6-2.3 6.3-3.9ZM12 3.5c2 0 3.9.7 5.4 1.9-1.6 1.5-3.6 2.7-5.9 3.6A44 44 0 0 0 8.6 4.2 8.5 8.5 0 0 1 12 3.5ZM7.1 4.9a42 42 0 0 1 3 4.6c-2.9.8-6 1.2-6.6 1.2A8.5 8.5 0 0 1 7.1 4.9ZM3.5 12v-.1c.8 0 4.3-.4 7.3-1.3l.6 1.3c-3.4 1.1-5.8 3.4-6.8 5A8.5 8.5 0 0 1 3.5 12Zm8.5 8.5c-2 0-3.8-.7-5.3-1.8.8-1.5 3-3.7 6.1-4.7 1 2.6 1.5 5.2 1.7 6-.8.3-1.6.5-2.5.5Zm4-1.1c-.2-1.1-.7-3.4-1.6-5.9 2-.4 4.2-.3 6.2.3a8.5 8.5 0 0 1-4.6 5.6Z" /></svg>;
    default:
      return <svg {...common} fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
  }
}

/** A team section: portraits in a responsive grid that lift and come into colour on hover, with names, roles and social links. */
export default function TeamPortraitGrid({ eyebrow, title, intro, members, className }: TeamPortraitGridProps) {
  const reduce = useReducedMotion();
  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-16", className)}>
      <div className="mx-auto max-w-2xl text-center">
        {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
        {intro && <p className="mt-4 text-muted-foreground text-pretty">{intro}</p>}
      </div>
      <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {members.map((m, i) => (
          <motion.li
            key={m.name}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: (i % 4) * 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="group"
          >
            <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
              <img src={m.photo} alt={`Portrait of ${m.name}`} loading="lazy" className="size-full object-cover grayscale transition-all duration-500 group-hover:scale-[1.03] group-hover:grayscale-0" />
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold">{m.name}</h3>
                <p className="text-sm text-muted-foreground">{m.role}</p>
              </div>
              {m.socials && m.socials.length > 0 && (
                <ul className="flex gap-1">
                  {m.socials.map((s) => (
                    <li key={s.kind}>
                      <a href={s.href} aria-label={`${m.name} on ${LABEL[s.kind]}`} className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <SocialGlyph kind={s.kind} />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {m.bio && <p className="mt-2 text-sm text-muted-foreground text-pretty">{m.bio}</p>}
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
