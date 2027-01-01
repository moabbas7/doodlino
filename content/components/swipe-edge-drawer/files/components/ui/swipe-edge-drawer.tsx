"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type DrawerSide = "left" | "right" | "bottom" | "top";

export interface SwipeEdgeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: DrawerSide;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

const PANEL: Record<DrawerSide, string> = {
  left: "inset-y-0 left-0 h-full w-[min(22rem,88vw)] rounded-r-3xl",
  right: "inset-y-0 right-0 h-full w-[min(22rem,88vw)] rounded-l-3xl",
  bottom: "inset-x-0 bottom-0 max-h-[85vh] rounded-t-3xl",
  top: "inset-x-0 top-0 max-h-[85vh] rounded-b-3xl",
};
const OFF: Record<DrawerSide, { x?: string; y?: string }> = { left: { x: "-100%" }, right: { x: "100%" }, bottom: { y: "100%" }, top: { y: "-100%" } };

/**
 * A drawer that slides in from any edge. Drag it back toward its edge to dismiss, press Escape,
 * or click the backdrop. Focus moves in on open, is trapped inside, and returns on close.
 * Drawers can open from inside other drawers; each one stacks on top.
 */
export default function SwipeEdgeDrawer({ open, onOpenChange, side = "right", title, description, children, className }: SwipeEdgeDrawerProps) {
  const panel = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const id = useId();
  const axis = side === "left" || side === "right" ? "x" : "y";
  const sign = side === "right" || side === "bottom" ? 1 : -1;

  useEffect(() => {
    if (!open) return;
    back.current = document.activeElement as HTMLElement | null;
    const t = requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])")?.focus());
    const key = (e: KeyboardEvent) => {
      // Only the top-most open drawer answers keys.
      const all = document.querySelectorAll("[data-swipe-drawer]");
      if (all[all.length - 1] !== panel.current) return;
      if (e.key === "Escape") { e.stopPropagation(); onOpenChange(false); }
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter((el) => !el.hasAttribute("disabled"));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1]!.focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0]!.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(t);
      document.removeEventListener("keydown", key);
      back.current?.focus?.();
    };
  }, [open, onOpenChange]);

  const end = (_: unknown, info: PanInfo) => {
    const d = info.offset[axis] * sign;
    const v = info.velocity[axis] * sign;
    if (d > 120 || v > 500) onOpenChange(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div className="absolute inset-0 bg-foreground/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => onOpenChange(false)} aria-hidden="true" />
          <motion.div
            ref={panel}
            data-swipe-drawer=""
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-t`}
            aria-describedby={description ? `${id}-d` : undefined}
            initial={reduce ? { opacity: 0 } : OFF[side]}
            animate={reduce ? { opacity: 1 } : { x: 0, y: 0 }}
            exit={reduce ? { opacity: 0 } : OFF[side]}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            drag={axis}
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
            dragElastic={sign === 1 ? (axis === "x" ? { left: 0.05, right: 0.9 } : { top: 0.05, bottom: 0.9 }) : axis === "x" ? { left: 0.9, right: 0.05 } : { top: 0.9, bottom: 0.05 }}
            onDragEnd={end}
            className={cn("absolute flex touch-none flex-col overflow-hidden border bg-background shadow-2xl", PANEL[side], className)}
          >
            {axis === "y" && <span aria-hidden="true" className={cn("mx-auto my-3 h-1.5 w-12 flex-none rounded-full bg-muted-foreground/30", side === "top" && "order-last")} />}
            <header className={cn("flex items-start justify-between gap-4 px-6", axis === "x" ? "pt-6" : "pt-1")}>
              <div>
                <h2 id={`${id}-t`} className="text-lg font-semibold">{title}</h2>
                {description && <p id={`${id}-d`} className="mt-1 text-sm text-muted-foreground">{description}</p>}
              </div>
              <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="grid size-9 flex-none place-items-center rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <X className="size-4" aria-hidden="true" />
              </button>
            </header>
            <div className="min-h-0 flex-1 touch-auto overflow-y-auto px-6 pb-6 pt-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
