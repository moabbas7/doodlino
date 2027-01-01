"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface Person {
  name: string;
  role: string;
  image: string;
  status: "online" | "away" | "busy";
}

const DEFAULTS: Person[] = [
  { name: "Ayesha Khan", role: "Design", status: "online", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop&crop=faces" },
  { name: "Daniel Ortiz", role: "Engineering", status: "busy", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&fit=crop&crop=faces" },
  { name: "Sara Malik", role: "Sales", status: "online", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=160&h=160&fit=crop&crop=faces" },
  { name: "Omar Siddiqui", role: "Product", status: "away", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&h=160&fit=crop&crop=faces" },
  { name: "Lena Park", role: "Support", status: "online", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=160&h=160&fit=crop&crop=faces" },
  { name: "Ravi Mehta", role: "Finance", status: "away", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=160&h=160&fit=crop&crop=faces" },
];

const DOT = { online: "#22c55e", away: "#f59e0b", busy: "#ef4444" };

/**
 * An overlapping avatar stack that fans out on hover or focus, lifts the avatar you point at
 * and shows its name, role and presence in a springy tooltip.
 */
export function AvatarPresenceGroup({ people = DEFAULTS, max = 5, className }: { people?: Person[]; max?: number; className?: string }) {
  const [spread, setSpread] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  const online = people.filter((p) => p.status === "online").length;

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div
        role="group"
        aria-label={`${people.length} teammates, ${online} online`}
        className="flex items-center"
        onMouseEnter={() => setSpread(true)}
        onMouseLeave={() => {
          setSpread(false);
          setHover(null);
        }}
        onFocus={() => setSpread(true)}
        onBlur={() => setSpread(false)}
      >
        {shown.map((p, i) => (
          <motion.button
            key={p.name}
            type="button"
            className="relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ zIndex: hover === i ? 50 : shown.length - i }}
            animate={{ marginLeft: i === 0 ? 0 : spread ? 6 : -16, y: hover === i ? -6 : 0, scale: hover === i ? 1.12 : 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            aria-label={`${p.name}, ${p.role}, ${p.status}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt="" className="size-12 rounded-full object-cover ring-[3px] ring-background" />
            <span className="absolute right-0 bottom-0 size-3.5 rounded-full ring-2 ring-background" style={{ background: DOT[p.status] }}>
              {p.status === "online" && (
                <span className="absolute inset-0 rounded-full motion-safe:animate-ping" style={{ background: DOT[p.status], opacity: 0.6 }} />
              )}
            </span>
            <AnimatePresence>
              {hover === i && (
                <motion.span
                  initial={{ opacity: 0, y: 8, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 rounded-xl bg-foreground px-3 py-2 text-left whitespace-nowrap text-background shadow-lg"
                >
                  <span className="block text-sm font-semibold">{p.name}</span>
                  <span className="flex items-center gap-1.5 text-xs opacity-75">
                    <span className="size-1.5 rounded-full" style={{ background: DOT[p.status] }} />
                    {p.role} · {p.status}
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
        {extra > 0 && (
          <motion.span
            animate={{ marginLeft: spread ? 6 : -16 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="relative grid size-12 place-items-center rounded-full bg-muted text-sm font-semibold ring-[3px] ring-background"
          >
            +{extra}
          </motion.span>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{online} online</span> · {people.length} in this workspace
      </p>
    </div>
  );
}

export default AvatarPresenceGroup;
