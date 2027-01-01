"use client";

import { Atom, Gem, Hexagon, Mountain, Orbit, Sun, Trees, Wind, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LogoItem {
  name: string;
  icon: LucideIcon;
}

const DEFAULT_LOGOS: LogoItem[] = [
  { name: "Northwind", icon: Wind },
  { name: "Lumen", icon: Sun },
  { name: "Orbitly", icon: Orbit },
  { name: "Quanta", icon: Atom },
  { name: "Hexa", icon: Hexagon },
  { name: "Peakline", icon: Mountain },
  { name: "Driftwood", icon: Trees },
  { name: "Cobalt", icon: Gem },
];

export function LogoMarquee({
  title = "Trusted by teams at",
  logos = DEFAULT_LOGOS,
  duration = 30,
  className,
}: {
  title?: string;
  logos?: LogoItem[];
  duration?: number;
  className?: string;
}) {
  return (
    <section className={cn("lm-root w-full py-8", className)}>
      <style>{`
        @keyframes lm-scroll { to { transform: translateX(-50%) } }
        .lm-track { animation: lm-scroll linear infinite }
        .lm-root:hover .lm-track { animation-play-state: paused }
        @media (prefers-reduced-motion: reduce) { .lm-track { animation: none } }
      `}</style>
      <p className="text-center text-sm text-muted-foreground">{title}</p>
      <div className="mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
        <ul className="lm-track flex w-max" style={{ animationDuration: `${duration}s` }}>
          {[...logos, ...logos].map((l, i) => (
            <li
              key={i}
              aria-hidden={i >= logos.length}
              className="flex items-center gap-2 px-8 text-muted-foreground/70 grayscale transition-all duration-300 hover:text-foreground hover:grayscale-0"
            >
              <l.icon className="size-6" strokeWidth={1.75} />
              <span className="text-xl font-semibold tracking-tight">{l.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default LogoMarquee;
