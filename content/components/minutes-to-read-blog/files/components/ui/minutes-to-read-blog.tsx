"use client";

import { useId, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TimedPost {
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  href: string;
  /** Reading time in minutes. */
  minutes: number;
  author: string;
  date: string;
}
export interface MinutesToReadBlogProps {
  /** Best first: when two choices fill the time equally well, the earlier posts win. */
  posts: TimedPost[];
  /** Asks for the time, before and after the number. */
  question?: [string, string];
  defaultMinutes?: number;
  max?: number;
  className?: string;
}

/** The set of posts that fills the time best without going over it. */
function fill(posts: TimedPost[], time: number) {
  const best: (number[] | undefined)[] = [[]];
  posts.forEach((p, i) => {
    for (let t = time; t >= p.minutes; t--) {
      const before = best[t - p.minutes];
      if (before && !best[t]) best[t] = [...before, i];
    }
  });
  for (let t = time; t > 0; t--) if (best[t]) return best[t]!;
  return [];
}

/**
 * A blog that asks how long you have. Slide to the minutes you can spare and it lays out the
 * articles that fit in exactly that time; the rest waits below.
 */
export default function MinutesToReadBlog({ posts, question = ["I have", "to read"], defaultMinutes = 12, max = 30, className }: MinutesToReadBlogProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [time, setTime] = useState(defaultMinutes);
  const picked = useMemo(() => fill(posts, time), [posts, time]);
  const total = picked.reduce((n, i) => n + posts[i].minutes, 0);
  const order = [...picked, ...posts.map((_, i) => i).filter((i) => !picked.includes(i))];
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 320, damping: 36 };

  return (
    <section aria-labelledby={`${id}-ask`} className={cn("w-full max-w-6xl", className)}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 id={`${id}-ask`} className="max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
          {question[0]} <span className="tabular-nums">{time}</span> {time === 1 ? "minute" : "minutes"} {question[1]}
        </h2>
        <div className="w-full shrink-0 lg:w-72">
          <input
            type="range"
            min={2}
            max={max}
            value={time}
            onChange={(e) => setTime(Number(e.target.value))}
            aria-label="Minutes you have"
            aria-valuetext={`${time} minutes`}
            style={{ background: `linear-gradient(90deg, var(--foreground) ${((time - 2) / (max - 2)) * 100}%, color-mix(in oklab, var(--foreground) 14%, transparent) 0)` }}
            className="h-2 w-full cursor-grab appearance-none rounded-full outline-none active:cursor-grabbing [&::-moz-range-thumb]:size-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[7px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-[var(--foreground)] [&::-moz-range-thumb]:bg-background [&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[7px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-[var(--foreground)] [&::-webkit-slider-thumb]:bg-background focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-ring/40"
          />
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            {picked.length ? `${picked.length === 1 ? "One article fits" : `${picked.length} articles fit`}, ${total} minutes together.` : "Nothing is that short. Two minutes more?"}
          </p>
        </div>
      </div>
      <ul className="mt-10 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {order.map((i) => {
          const p = posts[i], fits = picked.includes(i);
          return (
            <motion.li key={p.href} layout={reduce ? false : "position"} initial={false} animate={{ opacity: fits ? 1 : 0.42 }} transition={spring}>
              <a href={p.href} className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background">
                <article>
                  <div className="relative overflow-hidden rounded-2xl bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.imageAlt} loading="lazy" className={cn("aspect-[3/2] w-full object-cover transition-[scale,filter] duration-500 group-hover:scale-[1.03]", !fits && "grayscale")} />
                    <span className={cn("absolute bottom-3 left-3 rounded-full px-3 py-1.5 text-sm font-semibold tabular-nums transition-colors", fits ? "bg-white text-black" : "bg-black/55 text-white")}>{p.minutes} min</span>
                  </div>
                  <h3 className="mt-4 text-balance text-xl font-semibold leading-snug tracking-tight">{p.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-pretty text-[15px] text-muted-foreground">{p.excerpt}</p>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {p.author}, {p.date}
                  </p>
                </article>
              </a>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
