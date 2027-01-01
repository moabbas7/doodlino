"use client";

import { AnimatePresence, motion, useInView, useReducedMotion, type Variants } from "motion/react";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SoftFocusSwapProps {
  /** The real content. */
  children: ReactNode;
  /** While true the fallback shows; when it turns false the content blurs into focus. */
  loading?: boolean;
  /** Shown while loading. Defaults to three skeleton lines. */
  fallback?: ReactNode;
  /** Blur amount in px at the start of the fade. */
  blur?: number;
  /** Seconds. */
  duration?: number;
  /** Seconds before the fade in starts. Handy for staggering a list. */
  delay?: number;
  /** Distance in px the content travels while it fades. */
  offset?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  /** Wait until the element scrolls into view before fading in. */
  inView?: boolean;
  /** Only fade in the first time it enters the view. */
  once?: boolean;
  /** Screen reader text while loading. */
  loadingLabel?: string;
  className?: string;
}

function DefaultFallback() {
  return (
    <div className="space-y-2.5">
      <div className="h-3.5 w-3/4 animate-pulse rounded-full bg-muted" />
      <div className="h-3.5 w-full animate-pulse rounded-full bg-muted" />
      <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-muted" />
    </div>
  );
}

/**
 * Fades content in from a soft blur, and swaps a loading placeholder for the real content with
 * the same blur-fade. Works as a simple in-view reveal too: leave `loading` off.
 */
export default function SoftFocusSwap({
  children,
  loading = false,
  fallback,
  blur = 10,
  duration = 0.5,
  delay = 0,
  offset = 10,
  direction = "up",
  inView = true,
  once = true,
  loadingLabel = "Loading content",
  className,
}: SoftFocusSwapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once, margin: "0px 0px -40px 0px" });
  const reduce = useReducedMotion();
  const visible = inView ? seen : true;

  const axis = direction === "left" || direction === "right" ? "x" : "y";
  const sign = direction === "down" || direction === "right" ? -1 : 1;
  const shift = reduce || direction === "none" ? 0 : offset * sign;
  const soft = reduce ? "blur(0px)" : `blur(${blur}px)`;

  const variants: Variants = {
    hidden: { opacity: 0, filter: soft, [axis]: shift },
    visible: { opacity: 1, filter: "blur(0px)", [axis]: 0 },
    exit: { opacity: 0, filter: soft, [axis]: -shift / 2 },
  };

  return (
    <div ref={ref} aria-busy={loading} aria-live="polite" className={cn("grid", className)}>
      <AnimatePresence initial>
        {loading ? (
          <motion.div
            key="fallback"
            role="status"
            className="[grid-area:1/1]"
            variants={variants}
            initial="hidden"
            animate={visible ? "visible" : "hidden"}
            exit="exit"
            transition={{ duration: reduce ? 0.15 : duration * 0.6, ease: "easeOut" }}
          >
            <span className="sr-only">{loadingLabel}</span>
            {fallback ?? <DefaultFallback />}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            className="[grid-area:1/1]"
            variants={variants}
            initial="hidden"
            animate={visible ? "visible" : "hidden"}
            exit="exit"
            transition={{ duration: reduce ? 0.15 : duration, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
