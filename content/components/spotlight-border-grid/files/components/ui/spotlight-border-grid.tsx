"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { Gauge, Layers, Lock, Plug, Sparkles, Workflow, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SpotlightItem {
  icon: LucideIcon;
  title: string;
  text: string;
}

const DEFAULTS: SpotlightItem[] = [
  { icon: Gauge, title: "Fast by default", text: "Pages load in under a second on a 4G phone." },
  { icon: Lock, title: "Private data", text: "Every record is encrypted and role-checked." },
  { icon: Workflow, title: "Automations", text: "Turn repeat work into flows that run on their own." },
  { icon: Plug, title: "Integrations", text: "WhatsApp, Stripe, Sheets and 40 more apps." },
  { icon: Layers, title: "Audit trail", text: "See who changed what, and roll it back." },
  { icon: Sparkles, title: "AI built in", text: "Draft replies, summaries and reports in a click." },
];

/**
 * A grid of cards that share one light source: the cursor lights the borders of every
 * card it is near, and fills the card it is over with a soft glow.
 */
export function SpotlightBorderGrid({ items = DEFAULTS, className }: { items?: SpotlightItem[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  // One listener on the grid writes the cursor into each card's CSS variables.
  const move = (e: React.PointerEvent) => {
    const cards = ref.current?.querySelectorAll<HTMLElement>("[data-spot]");
    cards?.forEach((c) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--x", `${e.clientX - r.left}px`);
      c.style.setProperty("--y", `${e.clientY - r.top}px`);
    });
  };

  return (
    <div
      ref={ref}
      onPointerMove={move}
      className={cn("group/grid grid w-full max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}
    >
      {items.map((it, i) => (
        <motion.div
          key={it.title}
          data-spot
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="group relative rounded-2xl bg-border/70 p-px [--x:-999px] [--y:-999px]"
        >
          {/* border light: a radial gradient behind a 1px gap */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover/grid:opacity-100"
            style={{ background: "radial-gradient(260px circle at var(--x) var(--y), var(--foreground), transparent 45%)" }}
          />
          <div className="relative h-full overflow-hidden rounded-[15px] bg-card p-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: "radial-gradient(320px circle at var(--x) var(--y), color-mix(in oklab, var(--foreground) 7%, transparent), transparent 60%)" }}
            />
            <span className="relative grid size-10 place-items-center rounded-xl border bg-background">
              <it.icon className="size-5" />
            </span>
            <h3 className="relative mt-5 font-semibold">{it.title}</h3>
            <p className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground">{it.text}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default SpotlightBorderGrid;
