"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

export interface RollingStatTickerProps {
  /** Number to land on. */
  value: number;
  /** Number to start from. Set it higher than `value` to count down. */
  from?: number;
  /** Animation length in seconds. */
  duration?: number;
  /** Delay before counting starts, in seconds. */
  delay?: number;
  /** Digits after the decimal point. */
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Locale used for thousands separators. */
  locale?: string;
  /** Custom formatter; overrides decimals and locale. */
  format?: (n: number) => string;
  /** Count only the first time it scrolls into view. */
  once?: boolean;
  className?: string;
}

/** A number that counts up (or down) to its target when it scrolls into view, with tabular digits so nothing jitters. */
export default function RollingStatTicker({
  value,
  from = 0,
  duration = 2,
  delay = 0,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale = "en-US",
  format,
  once = true,
  className,
}: RollingStatTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();

  const fmt = useMemo(() => {
    if (format) return format;
    const nf = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return (n: number) => nf.format(n);
  }, [format, locale, decimals]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!inView) {
      el.textContent = fmt(from);
      return;
    }
    if (reduce) {
      el.textContent = fmt(value);
      return;
    }
    const controls = animate(from, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = fmt(v);
      },
    });
    return () => controls.stop();
  }, [inView, reduce, from, value, duration, delay, fmt]);

  return (
    <span className={cn("inline-flex items-baseline tabular-nums", className)}>
      <span className="sr-only">
        {prefix}
        {fmt(value)}
        {suffix}
      </span>
      <span aria-hidden className="inline-flex items-baseline">
        {prefix}
        <span ref={ref}>{fmt(from)}</span>
        {suffix}
      </span>
    </span>
  );
}
