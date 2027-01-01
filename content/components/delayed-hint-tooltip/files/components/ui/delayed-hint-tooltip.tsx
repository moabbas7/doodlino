"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type TooltipSide = "top" | "right" | "bottom" | "left";
export type TooltipAlign = "start" | "center" | "end";

export interface DelayedHintTooltipProps {
  /** The element that triggers the tooltip. Should be focusable (a button or link). */
  children: ReactNode;
  /** What the tooltip says. */
  content: ReactNode;
  /** Optional keyboard shortcut shown at the end, e.g. "⌘S". */
  shortcut?: string;
  side?: TooltipSide;
  align?: TooltipAlign;
  /** Milliseconds to wait on hover before opening. Focus opens right away. */
  delay?: number;
  /** Gap between trigger and tooltip in pixels. */
  offset?: number;
  /** Show a small arrow pointing to the trigger. */
  arrow?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const SIDE: Record<TooltipSide, string> = {
  top: "bottom-full",
  bottom: "top-full",
  left: "right-full",
  right: "left-full",
};

const ALIGN: Record<"x" | "y", Record<TooltipAlign, string>> = {
  x: { start: "left-0", center: "left-1/2 -translate-x-1/2", end: "right-0" },
  y: { start: "top-0", center: "top-1/2 -translate-y-1/2", end: "bottom-0" },
};

const ARROW: Record<TooltipSide, string> = {
  top: "top-full -mt-1 border-r border-b",
  bottom: "bottom-full -mb-1 border-l border-t",
  left: "left-full -ml-1 border-t border-r",
  right: "right-full -mr-1 border-b border-l",
};

const ARROW_ALIGN: Record<"x" | "y", Record<TooltipAlign, string>> = {
  x: { start: "left-3", center: "left-1/2 -translate-x-1/2", end: "right-3" },
  y: { start: "top-2.5", center: "top-1/2 -translate-y-1/2", end: "bottom-2.5" },
};

const SHIFT: Record<TooltipSide, { x?: number; y?: number }> = {
  top: { y: 4 },
  bottom: { y: -4 },
  left: { x: 4 },
  right: { x: -4 },
};

export default function DelayedHintTooltip({
  children,
  content,
  shortcut,
  side = "top",
  align = "center",
  delay = 400,
  offset = 8,
  arrow = true,
  open,
  onOpenChange,
  className,
}: DelayedHintTooltipProps) {
  const [inner, setInner] = useState(false);
  const isOpen = open ?? inner;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();
  const id = useId();
  const axis = side === "top" || side === "bottom" ? "x" : "y";

  function set(next: boolean) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  }

  function openLater() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => set(true), delay);
  }

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (open === undefined) setInner(false);
        onOpenChange?.(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, open, onOpenChange]);

  const trigger = isValidElement(children)
    ? cloneElement(children as ReactElement<{ "aria-describedby"?: string }>, { "aria-describedby": isOpen ? id : undefined })
    : children;

  const gap =
    side === "top"
      ? { marginBottom: offset }
      : side === "bottom"
        ? { marginTop: offset }
        : side === "left"
          ? { marginRight: offset }
          : { marginLeft: offset };

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={(e) => e.pointerType === "mouse" && openLater()}
      onPointerLeave={() => set(false)}
      onPointerDown={() => set(false)}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) set(true);
      }}
      onBlur={() => set(false)}
    >
      {trigger}
      <AnimatePresence>
        {isOpen && (
          <motion.span
            id={id}
            role="tooltip"
            style={gap}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, ...SHIFT[side] }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, ...SHIFT[side] }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className={cn(
              "pointer-events-none absolute z-50 w-max max-w-[min(16rem,calc(100vw-2rem))]",
              SIDE[side],
              ALIGN[axis][align],
            )}
          >
            <span
              className={cn(
                "relative flex items-center gap-2 rounded-lg border bg-popover px-2.5 py-1.5 text-xs leading-snug font-medium text-popover-foreground shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)]",
                className,
              )}
            >
              <span>{content}</span>
              {shortcut && (
                <kbd className="rounded border bg-muted px-1 font-sans text-[10px] font-medium text-muted-foreground">{shortcut}</kbd>
              )}
              {arrow && (
                <span
                  aria-hidden
                  className={cn("absolute size-2 rotate-45 border-border bg-popover", ARROW[side], ARROW_ALIGN[axis][align])}
                />
              )}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
