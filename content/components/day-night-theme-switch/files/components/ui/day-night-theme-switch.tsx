"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export type ThemeMode = "light" | "dark";

export interface DayNightThemeSwitchProps {
  /** Controlled theme. Leave empty to read and write the `dark` class on <html>. */
  theme?: ThemeMode;
  onThemeChange?: (theme: ThemeMode) => void;
  /** localStorage key used to remember the choice (uncontrolled mode only). */
  storageKey?: string;
  size?: "sm" | "md" | "lg";
  /** Accessible label for the switch. */
  label?: string;
  className?: string;
}

const SIZES = {
  sm: { w: 56, h: 30, knob: 22 },
  md: { w: 76, h: 40, knob: 30 },
  lg: { w: 100, h: 52, knob: 40 },
} as const;

const STARS = [
  { x: 18, y: 24, s: 2 },
  { x: 30, y: 62, s: 1.5 },
  { x: 42, y: 30, s: 1 },
  { x: 24, y: 44, s: 1 },
  { x: 50, y: 68, s: 1.5 },
  { x: 12, y: 70, s: 1 },
];

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
const getSnapshot = (): ThemeMode => (document.documentElement.classList.contains("dark") ? "dark" : "light");
const getServerSnapshot = (): ThemeMode => "light";

/** A sky-and-orbit switch: the sun slides across and turns into a cratered moon while stars come out. */
export default function DayNightThemeSwitch({
  theme,
  onThemeChange,
  storageKey = "theme",
  size = "md",
  label = "Dark mode",
  className,
}: DayNightThemeSwitchProps) {
  const reduce = useReducedMotion();
  const docTheme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const current = theme ?? docTheme;
  const dark = current === "dark";
  const dim = SIZES[size];
  const pad = (dim.h - dim.knob) / 2;
  const travel = dim.w - dim.knob - pad * 2;

  const toggle = useCallback(() => {
    const next: ThemeMode = dark ? "light" : "dark";
    if (theme === undefined) {
      const root = document.documentElement;
      root.classList.toggle("dark", next === "dark");
      root.style.colorScheme = next;
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // storage may be blocked; the class change still applies
      }
    }
    onThemeChange?.(next);
  }, [dark, theme, storageKey, onThemeChange]);

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 30 };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={label}
      onClick={toggle}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer overflow-hidden rounded-full border border-black/5 shadow-inner outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      style={{ width: dim.w, height: dim.h }}
    >
      {/* sky */}
      <motion.span
        aria-hidden
        className="absolute inset-0"
        initial={false}
        animate={{
          background: dark
            ? "linear-gradient(135deg, #0b1026 0%, #1b2350 60%, #2a2f6b 100%)"
            : "linear-gradient(135deg, #7cc4ff 0%, #9ed8ff 55%, #c8ebff 100%)",
        }}
        transition={{ duration: reduce ? 0 : 0.45 }}
      />
      {/* clouds */}
      <motion.span
        aria-hidden
        className="absolute inset-0"
        initial={false}
        animate={{ y: dark ? dim.h : 0, opacity: dark ? 0 : 1 }}
        transition={spring}
      >
        <span className="absolute rounded-full bg-white/90" style={{ width: dim.h * 0.7, height: dim.h * 0.36, right: dim.w * 0.1, bottom: dim.h * 0.14 }} />
        <span className="absolute rounded-full bg-white" style={{ width: dim.h * 0.42, height: dim.h * 0.42, right: dim.w * 0.2, bottom: dim.h * 0.22 }} />
        <span className="absolute rounded-full bg-white/70" style={{ width: dim.h * 0.5, height: dim.h * 0.26, right: dim.w * 0.02, bottom: dim.h * 0.36 }} />
      </motion.span>
      {/* stars */}
      <span aria-hidden className="absolute inset-0">
        {STARS.map((s, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-white"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s * (dim.h / 30), height: s.s * (dim.h / 30) }}
            initial={false}
            animate={{ opacity: dark ? [0.4, 1, 0.6] : 0, scale: dark ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.5, delay: dark ? 0.1 + i * 0.05 : 0 }}
          />
        ))}
      </span>
      {/* knob */}
      <motion.span
        aria-hidden
        className="absolute rounded-full"
        style={{ width: dim.knob, height: dim.knob, top: pad, left: pad }}
        initial={false}
        animate={{
          x: dark ? travel : 0,
          rotate: dark ? 270 : 0,
          backgroundColor: dark ? "#e6e8f2" : "#ffcf3f",
          boxShadow: dark
            ? "0 0 0 3px rgba(255,255,255,0.08), 0 0 14px rgba(200,210,255,0.45)"
            : "0 0 0 3px rgba(255,214,90,0.35), 0 0 18px rgba(255,190,40,0.7)",
        }}
        transition={spring}
      >
        {/* craters */}
        <motion.span className="absolute inset-0" initial={false} animate={{ opacity: dark ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.25 }}>
          <span className="absolute rounded-full bg-[#b9bdd0]" style={{ width: "30%", height: "30%", left: "20%", top: "22%" }} />
          <span className="absolute rounded-full bg-[#b9bdd0]" style={{ width: "18%", height: "18%", left: "58%", top: "52%" }} />
          <span className="absolute rounded-full bg-[#b9bdd0]" style={{ width: "14%", height: "14%", left: "30%", top: "64%" }} />
        </motion.span>
      </motion.span>
      <span className="sr-only">{dark ? "Dark theme on" : "Light theme on"}</span>
    </button>
  );
}
