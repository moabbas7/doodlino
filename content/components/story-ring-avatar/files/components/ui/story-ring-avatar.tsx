"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type AvatarStatus = "online" | "away" | "busy" | "offline";

export interface StoryRingAvatarProps {
  name: string;
  src?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  shape?: "circle" | "rounded";
  /** "new" draws a turning gradient ring, "seen" a quiet grey one. */
  ring?: "none" | "new" | "seen";
  status?: AvatarStatus;
  /** Unread count shown on a badge; over 99 shows 99+. */
  count?: number;
  onClick?: () => void;
  className?: string;
}

const SIZES = { xs: 24, sm: 32, md: 44, lg: 60, xl: 84 } as const;
const STATUS: Record<AvatarStatus, string> = { online: "bg-emerald-500", away: "bg-amber-400", busy: "bg-rose-500", offline: "bg-neutral-400" };
const HUES = [210, 265, 330, 20, 150, 190, 45, 290];

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

/** An avatar with a story-style ring, a status dot, an unread badge, and initials on a steady colour when the photo can't load. */
export default function StoryRingAvatar({ name, src, size = "md", shape = "circle", ring = "none", status, count, onClick, className }: StoryRingAvatarProps) {
  const [broken, setBroken] = useState(false);
  const reduce = useReducedMotion();
  const px = SIZES[size];
  const radius = shape === "circle" ? "9999px" : `${Math.round(px * 0.28)}px`;
  const hue = HUES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
  const showImg = src && !broken;
  const gap = ring === "none" ? 0 : Math.max(2, px * 0.06);
  const label = `${name}${status ? `, ${status}` : ""}${count ? `, ${count} unread` : ""}`;
  const Tag = onClick ? motion.button : motion.span;

  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick } : { role: "img" })}
      aria-label={label}
      whileTap={onClick && !reduce ? { scale: 0.94 } : undefined}
      className={cn("relative inline-grid shrink-0 place-items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className)}
      style={{ width: px + gap * 2, height: px + gap * 2, borderRadius: radius }}
    >
      {ring !== "none" && (
        <span aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ borderRadius: radius }}>
          <span
            className={cn("absolute inset-[-50%]", ring === "new" && !reduce && "animate-[spin_4s_linear_infinite]")}
            style={{ background: ring === "new" ? "conic-gradient(from 0deg, #f59e0b, #ef4444, #d946ef, #6366f1, #f59e0b)" : "var(--color-border, #d4d4d4)" }}
          />
        </span>
      )}
      <span
        className="relative grid size-full place-items-center overflow-hidden bg-background"
        style={{ width: px, height: px, borderRadius: radius, boxShadow: ring !== "none" ? `0 0 0 ${Math.max(1.5, px * 0.035)}px var(--background, #fff)` : undefined }}
      >
        {showImg ? (
          <img src={src} alt="" onError={() => setBroken(true)} className="size-full object-cover" draggable={false} />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-full place-items-center font-semibold text-white"
            style={{ background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 40) % 360} 70% 45%))`, fontSize: px * 0.38 }}
          >
            {initials(name)}
          </span>
        )}
      </span>
      {status && (
        <span
          aria-hidden="true"
          className={cn("absolute rounded-full ring-2 ring-background", STATUS[status])}
          style={{ width: Math.max(8, px * 0.24), height: Math.max(8, px * 0.24), right: gap + px * 0.02, bottom: gap + px * 0.02 }}
        >
          {status === "online" && !reduce && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60 [animation-duration:2.4s]" />}
        </span>
      )}
      {count ? (
        <motion.span
          key={count}
          aria-hidden="true"
          initial={reduce ? false : { scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold tabular-nums text-white ring-2 ring-background"
        >
          {count > 99 ? "99+" : count}
        </motion.span>
      ) : null}
    </Tag>
  );
}
