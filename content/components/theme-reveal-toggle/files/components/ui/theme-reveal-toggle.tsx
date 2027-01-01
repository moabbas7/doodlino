"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";
const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
};
const pageTheme = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

export interface ThemeRevealToggleProps {
  /** Controlled theme. Leave out to let the toggle read and set the `dark` class on <html>. */
  theme?: Theme;
  /** Called with the new theme, inside the transition, so the page can re-render before the snapshot. */
  onThemeChange?: (theme: Theme) => void;
  /** Length of the circular reveal in milliseconds. */
  duration?: number;
  className?: string;
}

/**
 * A theme switch that reveals the new theme with a circle growing out of the button.
 * Uses the View Transitions API and falls back to an instant switch where it is missing
 * or when the visitor prefers reduced motion.
 */
export function ThemeRevealToggle({ theme, onThemeChange, duration = 650, className }: ThemeRevealToggleProps) {
  const page = useSyncExternalStore(subscribe, pageTheme, () => "light" as Theme);
  const current = theme ?? page;

  const apply = (next: Theme) => {
    if (!theme) {
      const root = document.documentElement;
      root.classList.toggle("dark", next === "dark");
      root.classList.toggle("light", next === "light");
      root.style.colorScheme = next;
    }
    onThemeChange?.(next);
  };

  const toggle = (btn: HTMLButtonElement) => {
    const next: Theme = current === "dark" ? "light" : "dark";
    const doc = document as ViewTransitionDoc;
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply(next);
      return;
    }
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    doc
      .startViewTransition(() => flushSync(() => apply(next)))
      .ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          { duration, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {
        /* the reveal is decoration */
      });
  };

  const dark = current === "dark";
  return (
    <>
      {/* The reveal replaces the browser's default cross-fade. */}
      <style>{`::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}`}</style>
      <motion.button
        type="button"
        onClick={(e) => toggle(e.currentTarget)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        className={cn(
          "relative grid size-12 place-items-center overflow-hidden rounded-full border bg-card text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={dark ? "sun" : "moon"}
            initial={{ y: 18, rotate: -90, opacity: 0 }}
            animate={{ y: 0, rotate: 0, opacity: 1 }}
            exit={{ y: -18, rotate: 90, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className="grid place-items-center"
          >
            {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </>
  );
}

export default ThemeRevealToggle;
