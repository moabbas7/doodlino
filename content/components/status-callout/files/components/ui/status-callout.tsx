"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ChevronDown, CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalloutTone = "info" | "success" | "warning" | "error";

export interface StatusCalloutProps {
  tone?: CalloutTone;
  title: string;
  description?: ReactNode;
  /** Extra text hidden behind a "Show details" toggle. */
  details?: ReactNode;
  action?: { label: string; onClick: () => void };
  /** Closes itself after this many seconds; a thin bar shows the time left. Pauses on hover. */
  autoClose?: number;
  onClose?: () => void;
  className?: string;
}

const TONES: Record<CalloutTone, { icon: typeof Info; chip: string; bar: string; ring: string }> = {
  info: { icon: Info, chip: "bg-sky-500/15 text-sky-600 dark:text-sky-300", bar: "bg-sky-500", ring: "ring-sky-500/20" },
  success: { icon: CircleCheck, chip: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300", bar: "bg-emerald-500", ring: "ring-emerald-500/20" },
  warning: { icon: TriangleAlert, chip: "bg-amber-500/15 text-amber-600 dark:text-amber-300", bar: "bg-amber-500", ring: "ring-amber-500/25" },
  error: { icon: CircleAlert, chip: "bg-red-500/15 text-red-600 dark:text-red-300", bar: "bg-red-500", ring: "ring-red-500/20" },
};

/**
 * A callout card with a coloured icon chip, optional details that fold open,
 * an action, and an optional countdown that closes it on its own.
 */
export default function StatusCallout({ tone = "info", title, description, details, action, autoClose, onClose, className }: StatusCalloutProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(true);
  const [more, setMore] = useState(false);
  const [paused, setPaused] = useState(false);
  const detailsId = useId();
  const t = TONES[tone];
  const Icon = t.icon;

  const close = () => setOpen(false);

  // Time left runs down only while nobody is hovering or focused inside.
  const elapsed = useRef(0);
  const left = useMotionValue(1);
  const scaleX = useTransform(left, (v) => v);
  useAnimationFrame((_, delta) => {
    if (!autoClose || !open || paused) return;
    elapsed.current += delta;
    const v = Math.max(0, 1 - elapsed.current / (autoClose * 1000));
    left.set(v);
    if (v === 0) close();
  });

  return (
    <AnimatePresence onExitComplete={onClose}>
      {open && (
        <motion.div
          role={tone === "error" || tone === "warning" ? "alert" : "status"}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.2 } }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className={cn("relative w-full max-w-md overflow-hidden rounded-2xl border bg-card p-4 text-card-foreground shadow-[0_12px_32px_-16px_rgba(0,0,0,0.25)] ring-4", t.ring, className)}
        >
          <div className="flex gap-3">
            <span className={cn("grid size-9 flex-none place-items-center rounded-xl", t.chip)}>
              <Icon className="size-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-semibold">{title}</p>
              {description && <div className="mt-0.5 text-sm text-muted-foreground">{description}</div>}
              <AnimatePresence initial={false}>
                {details && more && (
                  <motion.div
                    id={detailsId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 rounded-lg bg-muted px-3 py-2 text-[13px] text-muted-foreground">{details}</div>
                  </motion.div>
                )}
              </AnimatePresence>
              {(details || action) && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {action && (
                    <button type="button" onClick={action.onClick} className="inline-flex h-8 items-center rounded-full bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {action.label}
                    </button>
                  )}
                  {details && (
                    <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more} aria-controls={detailsId} className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {more ? "Hide details" : "Show details"}
                      <ChevronDown className={cn("size-3.5 transition-transform", more && "rotate-180")} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </div>
            <button type="button" onClick={close} aria-label="Dismiss" className="-mr-1 -mt-1 grid size-8 flex-none place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {autoClose && !reduce && (
            <motion.span
              aria-hidden="true"
              className={cn("absolute inset-x-0 bottom-0 h-[3px] origin-left", t.bar)}
              style={{ scaleX }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
