"use client";

import { useId, useState, type ComponentType, type SVGProps } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface HighlightLink {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Shown as a small count after the label. */
  badge?: number;
}

export interface SpringHighlightLinksProps {
  links: HighlightLink[];
  /** href of the link for the current page; it keeps the highlight when nothing is hovered. */
  activeHref?: string;
  /** Row of pills or a vertical menu. */
  orientation?: "horizontal" | "vertical";
  /** Accessible name of the navigation. */
  label?: string;
  onNavigate?: (href: string) => void;
  className?: string;
}

/**
 * Icon links with one soft highlight that springs to whatever you point at or focus,
 * then settles back on the current page.
 */
export default function SpringHighlightLinks({ links, activeHref, orientation = "horizontal", label = "Sections", onNavigate, className }: SpringHighlightLinksProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const layoutId = useId();
  const target = hovered ?? activeHref ?? null;
  const vertical = orientation === "vertical";

  return (
    <nav aria-label={label} className={cn("inline-flex", className)}>
      <ul
        className={cn("relative flex gap-1 rounded-2xl border border-border bg-card p-1.5 shadow-sm", vertical ? "w-56 flex-col" : "flex-wrap items-center")}
        onMouseLeave={() => setHovered(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(null);
        }}
      >
        {links.map(({ href, label: text, icon: Icon, badge }) => {
          const current = href === activeHref;
          const lit = target === href;
          return (
            <li key={href} className="relative">
              {lit && (
                <motion.span
                  layoutId={layoutId}
                  aria-hidden="true"
                  className={cn("absolute inset-0 rounded-xl", current && !hovered ? "bg-primary/10" : "bg-muted")}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                />
              )}
              <a
                href={href}
                aria-current={current ? "page" : undefined}
                onMouseEnter={() => setHovered(href)}
                onFocus={() => setHovered(href)}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate(href);
                  }
                }}
                className={cn(
                  "relative z-10 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  current ? "text-foreground" : "text-muted-foreground hover:text-foreground focus-visible:text-foreground",
                  vertical && "w-full",
                )}
              >
                <Icon className={cn("size-4 flex-none transition-transform duration-300", lit && !reduce && "scale-110", current && "text-primary")} aria-hidden="true" />
                <span className="whitespace-nowrap">{text}</span>
                {badge ? (
                  <span className={cn("ml-auto min-w-5 rounded-full bg-primary px-1.5 text-center text-[11px] font-semibold leading-5 text-primary-foreground tabular-nums", !vertical && "ml-1")}>
                    {badge}
                    <span className="sr-only"> new</span>
                  </span>
                ) : null}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
