"use client";

import { useId, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface LampCordThemeToggleProps {
  /** Width of the lamp in pixels; everything else follows. */
  size?: number;
  /** How far the cord has to be pulled before the lamp switches, in pixels. */
  pull?: number;
  onChange?: (theme: "light" | "dark") => void;
  className?: string;
}

const never = () => () => {};

/**
 * A light/dark switch with a cord. Pull it down and let go, and the lamp and the page change
 * together; a click or the space bar pulls it for you. Uses next-themes, so the choice is kept.
 */
export default function LampCordThemeToggle({ size = 132, pull = 34, onChange, className }: LampCordThemeToggleProps) {
  const glow = `lamp-${useId().replace(/:/g, "")}`;
  const reduce = useReducedMotion();
  const { resolvedTheme, setTheme } = useTheme();
  const ready = useSyncExternalStore(never, () => true, () => false);
  const lit = ready && resolvedTheme !== "dark";
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // The cord hangs from the shade at 96,74 and sags a little to the side it is pulled to.
  const k = 132 / size;
  const cord = useTransform([x, y], ([dx, dy]: number[]) => `M96 74Q${96 + dx * k * 0.25} ${100 + dy * k * 0.5} ${96 + dx * k} ${128 + dy * k}`);

  const flip = () => {
    const next = lit ? "dark" : "light";
    setTheme(next);
    onChange?.(next);
  };
  const press = () => {
    if (!reduce) animate(y, [0, pull, 0], { duration: 0.55, times: [0, 0.35, 1], ease: ["easeOut", "backOut"] });
    window.setTimeout(flip, reduce ? 0 : 190);
  };

  return (
    <div className={cn("relative select-none", className)} style={{ width: size, height: size * 1.4 }}>
      <svg viewBox="0 0 132 185" className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={glow} x1="0" y1="74" x2="0" y2="185" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffd76a" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffd76a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path d="M20 74H112L150 185H-18Z" fill={`url(#${glow})`} initial={false} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.25 }} />
        <path d="M66 0V24" stroke="currentColor" strokeWidth="2.5" />
        <motion.circle cx="66" cy="74" r="13" initial={false} animate={{ fill: lit ? "#ffdf85" : "#8b8d92" }} transition={{ duration: reduce ? 0 : 0.2 }} />
        <path d="M54 24H78C80 24 81 25 82 27L114 70C116 73 114 76 111 76H21C18 76 16 73 18 70L50 27C51 25 52 24 54 24Z" className="fill-foreground" />
        <path d="M54 29 26 68" className="stroke-background" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
        <motion.path d={cord} stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.75" />
      </svg>
      <motion.button
        type="button"
        role="switch"
        aria-checked={ready && !lit}
        aria-label="Dark mode"
        disabled={!ready}
        drag
        dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
        dragElastic={{ top: 0.08, bottom: 0.6, left: 0.35, right: 0.35 }}
        dragTransition={{ bounceStiffness: 420, bounceDamping: 13 }}
        onDragEnd={() => y.get() > pull * 0.8 && flip()}
        onTap={press}
        onKeyDown={(e) => {
          // Enter already counts as a tap.
          if (e.key !== " ") return;
          e.preventDefault();
          if (!e.repeat) press();
        }}
        style={{ x, y, left: `${(96 / 132) * 100}%`, top: `${(128 / 185) * 100}%` }}
        className="absolute -ml-[22px] -mt-1.5 grid h-12 w-11 cursor-grab touch-none justify-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
      >
        <span className="h-7 w-3.5 rounded-b-full rounded-t-md bg-[#d9482b] shadow-md shadow-black/20" />
      </motion.button>
    </div>
  );
}
