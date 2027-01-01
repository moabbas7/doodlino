"use client";

import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Check, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BurningFuseBannerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  text?: string;
  tone?: "info" | "success" | "error";
  /** A button that is worth hurrying for, such as "Undo". */
  action?: { label: string; onClick: () => void };
  /** Seconds until the fuse has burned down. 0 keeps the banner. */
  seconds?: number;
  icon?: ReactNode;
  className?: string;
}

const TONES = {
  info: { icon: Info, color: "#2f6fde" },
  success: { icon: Check, color: "#1c9a5f" },
  error: { icon: TriangleAlert, color: "#d8433b" },
};
const SPARKS = [[-14, -11], [-4, -17], [9, -13], [15, -2], [-16, 2], [6, 12]];

function Banner({ onClose, title, text, tone = "info", action, seconds = 8, icon, className }: Omit<BurningFuseBannerProps, "open">) {
  const reduce = useReducedMotion();
  const [held, setHeld] = useState(false);
  const burnt = useMotionValue(0);
  const over = useRef(false);
  const last = useRef(0);
  const { icon: Icon, color } = TONES[tone];
  const left = useTransform(burnt, (b) => `${1 - b} 1`);
  const shift = useTransform(burnt, (b) => -b);
  const spot = useTransform(burnt, (b) => `${b * 100}%`);

  useAnimationFrame((now) => {
    // A tab that was asleep must not burn the whole fuse in one frame.
    const dt = Math.min(now - (last.current || now), 300);
    last.current = now;
    if (!seconds || held || over.current || document.hidden) return;
    burnt.set(Math.min(1, burnt.get() + dt / (seconds * 1000)));
    if (burnt.get() < 1) return;
    over.current = true;
    onClose();
  });

  return (
    <motion.div
      role={tone === "error" ? "alert" : "status"}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      initial={{ opacity: 0, y: reduce ? 0 : -26, scale: reduce ? 1 : 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, filter: "blur(6px)", transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className={cn("relative flex w-full max-w-lg items-center gap-3 max-sm:flex-wrap rounded-[22px] bg-popover p-4 pr-3 text-popover-foreground shadow-2xl shadow-black/15", className)}
    >
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full text-white sm:size-10" style={{ background: color }}>
        {icon ?? <Icon className="size-5" strokeWidth={2.4} />}
      </span>
      <div className="min-w-0 flex-1 max-sm:basis-[60%]">
        <p className="font-semibold leading-snug">{title}</p>
        {text && <p className="text-pretty text-sm text-muted-foreground">{text}</p>}
      </div>
      {action && (
        <button type="button" onClick={() => (action.onClick(), onClose())} className="h-10 shrink-0 rounded-full bg-foreground px-3.5 max-sm:order-last max-sm:ml-12 text-sm font-semibold text-background outline-none transition-opacity hover:opacity-85 focus-visible:ring-4 focus-visible:ring-ring/40">
          {action.label}
        </button>
      )}
      <button type="button" aria-label="Close" onClick={onClose} className="-ml-1 grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
        <X className="size-5" aria-hidden="true" />
      </button>
      {seconds > 0 && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0">
          <svg className="absolute inset-0 size-full overflow-visible">
            <rect x="0" y="0" rx="22" fill="none" className="size-full stroke-foreground/12" strokeWidth="2" />
            <motion.rect x="0" y="0" rx="22" fill="none" className="size-full" stroke={color} strokeWidth="3.5" pathLength={1} style={{ strokeDasharray: left, strokeDashoffset: shift }} />
          </svg>
          {!reduce && (
            <motion.span style={{ offsetPath: "inset(0 round 22px)", offsetRotate: "0deg", offsetDistance: spot }} className="absolute size-0">
              <motion.span animate={{ scale: held ? 0.55 : [1, 1.35, 0.9, 1.2, 1] }} transition={held ? { duration: 0.2 } : { duration: 0.42, repeat: Infinity }} className="absolute -left-[7px] -top-[7px] size-3.5 rounded-full bg-[radial-gradient(circle,#fff_18%,#ffd25e_42%,#ff7a1a_70%,transparent)] shadow-[0_0_16px_5px_rgb(255_140_40/0.55)]" />
              {!held &&
                SPARKS.map(([x, y], i) => (
                  <motion.span key={x} animate={{ x: [0, x], y: [0, y], opacity: [1, 0], scale: [1, 0.3] }} transition={{ duration: 0.44, repeat: Infinity, delay: i * 0.08, ease: "easeOut" }} className="absolute -left-[1.5px] -top-[1.5px] size-[3px] rounded-full bg-[#ffab3d]" />
                ))}
            </motion.span>
          )}
        </span>
      )}
    </motion.div>
  );
}

/**
 * A banner on a fuse. A spark runs around the edge and shows how long there is left; it waits while
 * you point at the banner or have the focus in it, and when it is back at the start, it is over.
 */
export default function BurningFuseBanner({ open, ...rest }: BurningFuseBannerProps) {
  return <AnimatePresence>{open && <Banner key="banner" {...rest} />}</AnimatePresence>;
}
