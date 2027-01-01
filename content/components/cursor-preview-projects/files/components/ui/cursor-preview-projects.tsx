"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ShowcaseProject {
  title: string;
  client: string;
  year: string;
  href: string;
  image: string;
  imageAlt: string;
}

export interface CursorPreviewProjectsProps {
  title?: string;
  projects: ShowcaseProject[];
  className?: string;
}

/**
 * A plain list of projects; hovering a row shows its picture floating beside the pointer on a
 * spring. On touch and keyboard focus the picture appears beside the row instead.
 */
export default function CursorPreviewProjects({ title = "Selected work", projects, className }: CursorPreviewProjectsProps) {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  return (
    <section className={cn("mx-auto w-full max-w-5xl px-4 py-16", className)}>
      <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
      <div
        ref={box}
        className="relative mt-6"
        onPointerMove={(e) => {
          const r = box.current?.getBoundingClientRect();
          if (!r) return;
          x.set(e.clientX - r.left);
          y.set(e.clientY - r.top);
        }}
        onPointerLeave={() => setActive(null)}
      >
        <ul className="border-t">
          {projects.map((p, i) => (
            <li key={p.href} className="border-b">
              <a
                href={p.href}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onFocus={(e) => {
                  const r = box.current?.getBoundingClientRect();
                  const t = e.currentTarget.getBoundingClientRect();
                  if (r) {
                    x.jump(r.width * 0.7);
                    y.jump(t.top - r.top + t.height / 2);
                  }
                  setActive(i);
                }}
                onBlur={() => setActive(null)}
                className={cn("group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[1fr_12rem_4rem_auto]", active !== null && active !== i && "opacity-40")}
              >
                <span className="font-display text-2xl font-semibold tracking-tight transition-transform group-hover:translate-x-1 sm:text-4xl">{p.title}</span>
                <span className="text-sm text-muted-foreground max-sm:col-start-1 max-sm:row-start-2">{p.client}</span>
                <span className="text-sm tabular-nums text-muted-foreground max-sm:hidden">{p.year}</span>
                <ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <AnimatePresence>
          {active !== null && projects[active] && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-10 hidden w-64 sm:block"
              style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img
                  key={active}
                  src={projects[active].image}
                  alt=""
                  initial={reduce ? false : { opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="aspect-[4/3] w-full rounded-xl object-cover shadow-2xl"
                />
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
