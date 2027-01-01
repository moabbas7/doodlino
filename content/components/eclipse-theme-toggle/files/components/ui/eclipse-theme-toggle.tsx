"use client";

import { useEffect, useId, useState } from "react";
import { useTheme } from "next-themes";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface EclipseThemeToggleProps {
  /** Pixel size of the button. */
  size?: number;
  className?: string;
  onChange?: (theme: "light" | "dark") => void;
}

/**
 * A light/dark switch drawn as a sun that a shadow slides across into a crescent moon.
 * Uses next-themes, so the choice is saved and there is no flash on load; until the
 * theme is known it renders a neutral placeholder of the same size.
 */
export default function EclipseThemeToggle({ size = 40, className, onChange }: EclipseThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const reduce = useReducedMotion();
  const maskId = `eclipse-${useId().replace(/:/g, "")}`;
  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 22 };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      disabled={!mounted}
      onClick={() => {
        const next = dark ? "light" : "dark";
        setTheme(next);
        onChange?.(next);
      }}
      style={{ width: size, height: size }}
      className={cn("relative grid place-items-center rounded-full border border-border bg-background text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60", className)}
    >
      <svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <motion.circle r="9" fill="black" initial={false} animate={{ cx: dark ? 17 : 32, cy: dark ? 7 : -8 }} transition={spring} />
        </mask>
        <motion.circle cx="12" cy="12" fill="currentColor" stroke="none" mask={`url(#${maskId})`} initial={false} animate={{ r: dark ? 9 : 5 }} transition={spring} />
        <motion.g initial={false} animate={{ opacity: dark ? 0 : 1, rotate: dark ? -45 : 0, scale: dark ? 0.6 : 1 }} transition={spring} style={{ transformOrigin: "12px 12px" }}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={12 + Math.cos(a) * 8} y1={12 + Math.sin(a) * 8} x2={12 + Math.cos(a) * 10.5} y2={12 + Math.sin(a) * 10.5} />;
          })}
        </motion.g>
      </svg>
    </button>
  );
}
