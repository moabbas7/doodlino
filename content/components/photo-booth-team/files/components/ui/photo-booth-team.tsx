"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface BoothMember {
  name: string;
  role: string;
  photo: string;
  /** One line in their own words, printed on the last frame. */
  line: string;
  href?: string;
}
export interface PhotoBoothTeamProps {
  title: string;
  text?: string;
  members: BoothMember[];
  className?: string;
}

/** Four poses out of one photo: where to look, how close, and how it was printed. */
const POSES = [
  { at: "50% 40%", zoom: 1, flip: 1, print: "grayscale(1) contrast(1.15)" },
  { at: "42% 32%", zoom: 1.5, flip: 1, print: "grayscale(1) contrast(1.3) brightness(1.08)" },
  { at: "55% 45%", zoom: 1.18, flip: -1, print: "sepia(0.55) contrast(1.1)" },
];

/**
 * The team as strips from a photo booth. Each strip hangs a little crooked; point at one, focus it
 * or tap it, and it straightens and runs through its frames to what the person has to say.
 */
export default function PhotoBoothTeam({ title, text, members, className }: PhotoBoothTeamProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [on, setOn] = useState<number | null>(null);

  return (
    <section aria-labelledby={`${id}-title`} className={cn("w-full max-w-6xl", className)}>
      <div className="max-w-2xl">
        <h2 id={`${id}-title`} className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h2>
        {text && <p className="mt-4 text-pretty text-lg text-muted-foreground">{text}</p>}
      </div>
      <ul className="mt-12 grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 sm:gap-x-9 lg:grid-cols-5">
        {members.map((m, i) => {
          const live = on === i, tilt = [-2.4, 1.6, -0.8, 2.6, -1.8][i % 5];
          return (
            <li key={m.name}>
              <motion.button
                type="button"
                aria-expanded={live}
                aria-describedby={`${id}-${i}`}
                aria-label={`${m.name}, ${m.role}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setOn(null)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOn(i)}
                onBlur={() => setOn(null)}
                onClick={() => setOn(live ? null : i)}
                animate={{ rotate: live ? 0 : tilt, y: live ? -6 : 0 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 18 }}
                style={{ transformOrigin: "50% -20%" }}
                className="block w-full rounded-[4px] bg-white p-2 pb-3 text-left shadow-[0_1px_2px_rgb(0_0_0/0.2),0_14px_26px_-12px_rgb(0_0_0/0.4)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
              >
                <span className="block aspect-[4/9.4] overflow-hidden [container-type:size]">
                  <motion.span initial={false} animate={{ y: live ? "calc(-100% + 100cqh)" : "calc(0% + 0cqh)" }} transition={reduce ? { duration: 0 } : { duration: 0.75, ease: [0.6, 0.05, 0.2, 1] }} className="flex flex-col gap-1.5">
                    {POSES.map((p, k) => (
                      <span key={k} className="block aspect-[4/4.55] shrink-0 overflow-hidden bg-neutral-300">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.photo} alt="" loading="lazy" draggable={false} className="size-full object-cover" style={{ objectPosition: p.at, filter: p.print, transform: `scale(${p.zoom * p.flip}, ${p.zoom})`, transformOrigin: p.at }} />
                      </span>
                    ))}
                    <span id={`${id}-${i}`} className="flex aspect-[4/4.55] shrink-0 flex-col justify-center bg-[#d8342c] p-3 text-[15px] font-semibold leading-snug text-white">
                      {m.line}
                    </span>
                  </motion.span>
                </span>
              </motion.button>
              <p className="mt-4 font-semibold">{m.href ? <a href={m.href} className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{m.name}</a> : m.name}</p>
              <p className="text-sm text-muted-foreground">{m.role}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
