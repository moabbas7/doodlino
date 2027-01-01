"use client";

import { useRef, useState, type ComponentType, type SVGProps } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export interface DockApp {
  id: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  href?: string;
  onClick?: () => void;
  /** Shows a small dot under the icon. */
  active?: boolean;
}

export interface GlassMagnifyDockProps {
  apps: DockApp[];
  /** Resting icon size in px. */
  size?: number;
  /** Size under the pointer in px. */
  magnified?: number;
  className?: string;
}

function DockIcon({ app, mouseX, size, magnified, reduce }: { app: DockApp; mouseX: MotionValue<number>; size: number; magnified: number; reduce: boolean | null }) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const [tip, setTip] = useState(false);
  const dist = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - (r.left + r.width / 2) : Infinity;
  });
  const target = useTransform(dist, [-150, 0, 150], [size, magnified, size]);
  const w = useSpring(target, { stiffness: 320, damping: 22, mass: 0.2 });
  const Tag = app.href ? "a" : "button";
  const Icon = app.icon;

  return (
    <li className="relative flex flex-col items-center">
      <AnimatePresence>
        {tip && (
          <motion.span role="tooltip" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 2 }} className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background">
            {app.label}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.div style={{ width: reduce ? size : w, height: reduce ? size : w }}>
        <Tag
          ref={ref}
          {...(app.href ? { href: app.href } : { type: "button" as const, onClick: app.onClick })}
          aria-label={app.label}
          onMouseEnter={() => setTip(true)}
          onMouseLeave={() => setTip(false)}
          onFocus={() => setTip(true)}
          onBlur={() => setTip(false)}
          className="grid size-full place-items-center rounded-[28%] border border-white/40 bg-white/40 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,.7),0_6px_16px_rgba(0,0,0,.12)] outline-none backdrop-blur-md transition-colors hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-ring dark:border-white/10 dark:bg-white/10 dark:hover:bg-white/20"
        >
          <Icon className="size-[45%]" aria-hidden="true" />
        </Tag>
      </motion.div>
      <span aria-hidden="true" className={cn("mt-1 size-1 rounded-full bg-foreground/70 transition-opacity", app.active ? "opacity-100" : "opacity-0")} />
    </li>
  );
}

/** A frosted-glass app dock whose icons swell toward the pointer on springs, with labels on hover or focus. */
export default function GlassMagnifyDock({ apps, size = 44, magnified = 72, className }: GlassMagnifyDockProps) {
  const mouseX = useMotionValue(Infinity);
  const reduce = useReducedMotion();
  return (
    <nav aria-label="Dock" className={cn("max-w-full", className)}>
      <ul
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="flex items-end gap-2 overflow-x-auto rounded-3xl border border-white/50 bg-white/25 px-3 pb-1.5 pt-3 shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_20px_50px_rgba(0,0,0,.18)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/10 dark:bg-black/25"
      >
        {apps.map((a) => <DockIcon key={a.id} app={a} mouseX={mouseX} size={size} magnified={magnified} reduce={reduce} />)}
      </ul>
    </nav>
  );
}
