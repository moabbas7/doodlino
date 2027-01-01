"use client";

import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BioLink {
  title: string;
  href: string;
  note?: string;
  image?: string;
  icon?: ReactNode;
}

export interface BioMood {
  name: string;
  /** Page, text and card colours. */
  page: string;
  ink: string;
  card: string;
}

export interface LinkInBioPageProps {
  name: string;
  bio: string;
  avatar: string;
  cover: { src: string; alt: string };
  /** The first one gets the big card. */
  links: BioLink[];
  /** Small round buttons under the text. */
  contacts?: { label: string; href: string; icon: ReactNode }[];
  moods?: BioMood[];
  /** Address that is shared. Defaults to the page people are on. */
  url?: string;
  className?: string;
}

const MOODS: BioMood[] = [
  { name: "Clay", page: "#efe6df", ink: "#35221a", card: "#fffaf6" },
  { name: "Night", page: "#1b1d2a", ink: "#f1eefc", card: "#292c3e" },
  { name: "Sky", page: "#cfe0f5", ink: "#12284a", card: "#f4f9ff" },
  { name: "Plum", page: "#4a1f3d", ink: "#fdeaf4", card: "#5f2c50" },
];

/**
 * One page for all your links, made for a phone. The latest work gets the big card, the rest
 * follows underneath, and a tap on a colour paints the whole page from that spot.
 */
export default function LinkInBioPage({ name, bio, avatar, cover, links, contacts = [], moods = MOODS, url, className }: LinkInBioPageProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState(0);
  const [wave, setWave] = useState<{ x: number; y: number; from: number; to: number } | null>(null);
  const [shared, setShared] = useState(false);
  const { page, ink, card } = moods[mood];
  const [lead, ...rest] = links;

  const paint = (i: number, el: HTMLElement) => {
    if (i === mood) return;
    const box = root.current?.getBoundingClientRect();
    const dot = el.getBoundingClientRect();
    if (box && !reduce) setWave({ x: dot.left - box.left + dot.width / 2, y: dot.top - box.top + dot.height / 2, from: mood, to: i });
    setMood(i);
  };
  const share = async () => {
    const link = url ?? window.location.href;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return void (await navigator.share({ title: name, url: link }));
      await navigator.clipboard.writeText(link);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      // closed without sharing
    }
  };

  const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

  return (
    <div ref={root} className={cn("relative isolate w-full max-w-[400px] overflow-hidden rounded-[2.25rem] shadow-2xl shadow-black/20 transition-[color] duration-500", className)} style={{ color: ink, background: moods[wave ? wave.from : mood].page }}>
      <AnimatePresence>
        {wave && (
          <motion.span
            key={wave.to}
            aria-hidden="true"
            className="absolute inset-0 -z-10"
            style={{ background: moods[wave.to].page }}
            initial={{ clipPath: `circle(0px at ${wave.x}px ${wave.y}px)` }}
            animate={{ clipPath: `circle(1100px at ${wave.x}px ${wave.y}px)` }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
            onAnimationComplete={() => setWave(null)}
          />
        )}
      </AnimatePresence>

      <div className="relative h-40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover.src} alt={cover.alt} className="size-full object-cover" />
        <button type="button" onClick={share} aria-label="Share this page" className="absolute right-4 top-4 inline-flex h-10 items-center gap-2 rounded-full bg-black/45 px-3.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          {shared ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
          <span role="status">{shared ? "Link copied" : "Share"}</span>
        </button>
      </div>

      <div className="px-5 pb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatar} alt={name} className="relative -mt-11 size-[5.5rem] rounded-full object-cover ring-[5px] transition-[--tw-ring-color] duration-500" style={{ "--tw-ring-color": page } as React.CSSProperties} />
        <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight">{name}</h1>
        <p className="mt-1.5 text-pretty text-[15px] leading-relaxed opacity-80">{bio}</p>

        {contacts.length > 0 && (
          <ul className="mt-4 flex gap-2">
            {contacts.map((c) => (
              <li key={c.label}>
                <a href={c.href} aria-label={c.label} title={c.label} className={cn("grid size-11 place-items-center rounded-full transition-[background-color,transform] duration-300 hover:-translate-y-0.5 motion-reduce:transform-none [&_svg]:size-[1.15rem]", focus)} style={{ background: card }}>
                  {c.icon}
                </a>
              </li>
            ))}
          </ul>
        )}

        <ul className="mt-5 grid grid-cols-1 gap-2.5">
          {lead && (
            <li>
              <a href={lead.href} className={cn("group block overflow-hidden rounded-3xl transition-colors duration-500", focus)} style={{ background: card }}>
                {lead.image && (
                  <span className="block aspect-[16/9] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={lead.image} alt="" className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none" />
                  </span>
                )}
                <span className="flex items-center gap-3 p-4">
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold leading-snug">{lead.title}</span>
                    {lead.note && <span className="block text-sm opacity-70">{lead.note}</span>}
                  </span>
                  <ArrowUpRight className="size-5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            </li>
          )}
          {rest.map((l) => (
            <li key={l.title}>
              <a href={l.href} className={cn("group flex items-center gap-3.5 rounded-2xl p-2.5 pr-4 transition-colors duration-500", focus)} style={{ background: card }}>
                {l.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.image} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl transition-colors duration-500 [&_svg]:size-5" style={{ background: page }}>
                    {l.icon}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{l.title}</span>
                  {l.note && <span className="block truncate text-sm opacity-70">{l.note}</span>}
                </span>
                <ArrowUpRight className="size-[1.125rem] shrink-0 opacity-50 transition-[transform,opacity] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>

        {moods.length > 1 && (
          <div role="radiogroup" aria-label="Page colour" className="mt-6 flex justify-center gap-3">
            {moods.map((m, i) => (
              <button key={m.name} type="button" role="radio" aria-checked={i === mood} aria-label={m.name} title={m.name} onClick={(e) => paint(i, e.currentTarget)} className={cn("grid size-9 place-items-center rounded-full", focus)}>
                <span className="block size-6 rounded-full ring-2 ring-offset-2 transition-shadow" style={{ background: m.page, "--tw-ring-color": i === mood ? ink : "transparent", "--tw-ring-offset-color": page, boxShadow: `0 0 0 1px ${ink}40${i === mood ? `, 0 0 0 3px ${page}, 0 0 0 5px ${ink}` : ""}` } as React.CSSProperties} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
