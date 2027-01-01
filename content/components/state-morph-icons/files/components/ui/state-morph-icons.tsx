"use client";

import { motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";

export type MorphIconName = "menu" | "play" | "lock" | "mic" | "bell" | "eye" | "plus" | "download" | "heart" | "volume" | "bookmark" | "send";

export interface StateMorphIconProps {
  name: MorphIconName;
  /** Which of its two states the icon shows. */
  on: boolean;
  /** Width and height in pixels. */
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/** What each icon says in its two states: off, on. */
export const MORPH_LABELS: Record<MorphIconName, [off: string, on: string]> = {
  menu: ["Menu", "Close"],
  play: ["Play", "Pause"],
  lock: ["Locked", "Unlocked"],
  mic: ["Mic on", "Muted"],
  bell: ["Notify", "Silent"],
  eye: ["Visible", "Hidden"],
  plus: ["Add", "Added"],
  download: ["Download", "Saved"],
  heart: ["Like", "Liked"],
  volume: ["Sound", "No sound"],
  bookmark: ["Save", "Saved"],
  send: ["Send", "Sent"],
};

type Draw = (on: boolean, t: Transition) => React.ReactNode;

/** A line drawn across an icon to cross it out. The wider one underneath cuts a gap into the icon. */
const slash: Draw = (on, t) => (
  <motion.path d="M4 4l16 16" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={t} />
);

const DRAW: Record<MorphIconName, Draw> = {
  menu: (on, t) => (
    <>
      <motion.path d="M4 7h16" style={{ originX: "50%", originY: "50%" }} initial={false} animate={on ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }} transition={t} />
      <motion.path d="M4 12h16" initial={false} animate={{ scaleX: on ? 0 : 1, opacity: on ? 0 : 1 }} transition={t} />
      <motion.path d="M4 17h16" style={{ originX: "50%", originY: "50%" }} initial={false} animate={on ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }} transition={t} />
    </>
  ),
  play: (on, t) => (
    <g fill="currentColor">
      <motion.path initial={false} animate={{ d: on ? "M7 5L10 5L10 19L7 19Z" : "M7 5L12.5 8.5L12.5 15.5L7 19Z" }} transition={t} />
      <motion.path initial={false} animate={{ d: on ? "M14 5L17 5L17 19L14 19Z" : "M12.5 8.5L18 12L18 12L12.5 15.5Z" }} transition={t} />
    </g>
  ),
  lock: (on, t) => (
    <>
      <rect x="5" y="11" width="14" height="9.5" rx="2.5" />
      <motion.path d="M8 11V7.5a4 4 0 0 1 8 0V11" style={{ originX: "0%", originY: "100%" }} initial={false} animate={on ? { rotate: -24, y: -1.5 } : { rotate: 0, y: 0 }} transition={t} />
      <motion.path d="M12 15v2" initial={false} animate={{ opacity: on ? 0.35 : 1 }} transition={t} />
    </>
  ),
  mic: (on, t) => (
    <>
      <motion.g initial={false} animate={{ opacity: on ? 0.45 : 1 }} transition={t}>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
      </motion.g>
      {slash(on, t)}
    </>
  ),
  bell: (on, t) => (
    <>
      <motion.g style={{ originX: "50%", originY: "10%" }} initial={false} animate={{ opacity: on ? 0.45 : 1, rotate: on ? 0 : [0, 14, -11, 7, -3, 0] }} transition={on ? t : { ...t, type: "tween", duration: t.duration === 0 ? 0 : 0.6 }}>
        <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
        <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
      </motion.g>
      {slash(on, t)}
    </>
  ),
  eye: (on, t) => (
    <>
      <motion.path initial={false} animate={{ d: on ? "M2.5 11Q12 18.5 21.5 11Q12 18.5 2.5 11Z" : "M2.5 12Q12 1.5 21.5 12Q12 22.5 2.5 12Z" }} transition={t} />
      <motion.circle cx="12" cy="12" r="2.8" initial={false} animate={{ scale: on ? 0 : 1, opacity: on ? 0 : 1 }} transition={t} />
      <motion.path d="M6 15.2l-1.5 2.3M12 17v2.7M18 15.2l1.5 2.3" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={t} />
    </>
  ),
  plus: (on, t) => (
    <>
      <motion.path initial={false} animate={{ d: on ? "M5 12.5L10 17.5L10 17.5" : "M12 5L12 12L12 19" }} transition={t} />
      <motion.path initial={false} animate={{ d: on ? "M10 17.5L14.5 12.5L19.5 7" : "M5 12L12 12L19 12" }} transition={t} />
    </>
  ),
  download: (on, t) => (
    <>
      <motion.path initial={false} animate={{ d: on ? "M8 12L11 15L11 15" : "M12 4L12 9L12 15" }} transition={t} />
      <motion.path initial={false} animate={{ d: on ? "M8 12L11 15L17 8" : "M7.5 10.5L12 15L16.5 10.5" }} transition={t} />
      <path d="M4.5 16v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V16" />
    </>
  ),
  heart: (on, t) => (
    <motion.path
      d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"
      style={{ originX: "50%", originY: "55%" }}
      initial={false}
      animate={{ fill: on ? "#ef3e5b" : "#ef3e5b00", stroke: on ? "#ef3e5b" : "currentColor", scale: on && t.duration !== 0 ? [1, 0.75, 1.18, 1] : 1 }}
      transition={{ ...t, type: "tween", duration: t.duration === 0 ? 0 : 0.45 }}
    />
  ),
  volume: (on, t) => (
    <>
      <path d="M4 9.5h3L11.5 6v12L7 14.5H4z" />
      <motion.path initial={false} animate={{ d: on ? "M15 9.5Q17.5 12 20 14.5" : "M15 9Q17.6 12 15 15" }} transition={t} />
      <motion.path initial={false} animate={{ d: on ? "M20 9.5Q17.5 12 15 14.5" : "M17.8 6.5Q22.6 12 17.8 17.5" }} transition={t} />
    </>
  ),
  bookmark: (on, t) => (
    <>
      <path d="M6.5 4h11v16.5L12 16.6 6.5 20.5z" />
      <motion.path d="M6.5 4h11v16.5L12 16.6 6.5 20.5z" fill="currentColor" style={{ originX: "50%", originY: "0%" }} initial={false} animate={{ scaleY: on ? 1 : 0 }} transition={t} />
    </>
  ),
  send: (on, t) => (
    <>
      <motion.g initial={false} animate={on ? { x: 12, y: -12, opacity: 0, scale: 0.6 } : { x: 0, y: 0, opacity: 1, scale: 1 }} transition={t}>
        <path d="M20.5 3.5 3.5 10l7 3.5 3.5 7zM20.5 3.5l-10 10" />
      </motion.g>
      <motion.path d="m5 12.5 5 5 9.5-10.5" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ ...t, delay: on && t.duration !== 0 ? 0.14 : 0 }} />
    </>
  ),
};

/**
 * Twelve line icons that turn into their own opposite: play becomes pause, a lock springs open, an
 * eye closes. The icon has no button of its own; put it in yours and pass the state.
 */
export default function StateMorphIcon({ name, on, size = 24, strokeWidth = 1.8, className }: StateMorphIconProps) {
  const reduce = useReducedMotion();
  const t: Transition = reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 26 };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={cn("shrink-0 overflow-visible", className)}>
      {DRAW[name](on, t)}
    </svg>
  );
}
