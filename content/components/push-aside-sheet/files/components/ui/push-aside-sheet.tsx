"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type SheetSide = "top" | "right" | "bottom" | "left";
export interface PushAsideSheetProps {
  /** The side it comes from, or null while it is shut. */
  side: SheetSide | null;
  onClose: () => void;
  title: string;
  /** What is in the sheet. */
  sheet: ReactNode;
  /** The page behind it, which moves out of the way. */
  children: ReactNode;
  /** Colour that shows behind the page. */
  behind?: string;
  className?: string;
}

const PLACE: Record<SheetSide, string> = {
  top: "inset-x-0 top-0 max-h-[80%] rounded-b-[28px]",
  bottom: "inset-x-0 bottom-0 max-h-[80%] rounded-t-[28px]",
  left: "inset-y-0 left-0 w-[min(84%,340px)] rounded-r-[28px]",
  right: "inset-y-0 right-0 w-[min(84%,340px)] rounded-l-[28px]",
};
const AWAY: Record<SheetSide, { x: string; y: string }> = { top: { x: "0%", y: "-104%" }, bottom: { x: "0%", y: "104%" }, left: { x: "-104%", y: "0%" }, right: { x: "104%", y: "0%" } };
/** Where the page goes: away from the sheet and a little back. */
const PUSH: Record<SheetSide, { x: string; y: string }> = { top: { x: "0%", y: "16%" }, bottom: { x: "0%", y: "-16%" }, left: { x: "26%", y: "0%" }, right: { x: "-26%", y: "0%" } };
const FOCUSABLE = "a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex='-1'])";

/**
 * A sheet from any of the four sides. The page steps back and to the other side to make room for
 * it, so it is always clear where the sheet came from and where to throw it to get rid of it.
 */
export default function PushAsideSheet({ side, onClose, title, sheet, children, behind = "#17171b", className }: PushAsideSheetProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const began = useRef(0);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 330, damping: 36 };

  useEffect(() => {
    if (!side) return;
    from.current = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    return () => from.current?.focus();
  }, [side]);

  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") return onClose();
    if (e.key !== "Tab" || !panel.current) return;
    const all = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = all[0], last = all[all.length - 1];
    const now = document.activeElement;
    const round = e.shiftKey ? (now === first || now === panel.current) && last : now === last && first;
    if (!round) return;
    e.preventDefault();
    round.focus();
  };
  const thrown = (e: Event, info: PanInfo) => {
    if (!side) return;
    const upDown = side === "top" || side === "bottom";
    const sign = side === "top" || side === "left" ? -1 : 1;
    const way = (upDown ? info.offset.y : info.offset.x) * sign, speed = (upDown ? info.velocity.y : info.velocity.x) * sign;
    // Pulled far enough, or a short quick flick: quick at the end, or quick all the way (px per ms).
    const quick = speed > 300 || way / Math.max(1, e.timeStamp - began.current) > 0.3;
    if (way > 90 || (way > 16 && quick)) onClose();
  };

  return (
    <div className={cn("relative isolate overflow-hidden", className)} style={{ background: behind }}>
      <motion.div
        inert={side !== null}
        initial={false}
        animate={side ? { ...(reduce ? {} : PUSH[side]), scale: reduce ? 1 : 0.88, borderRadius: 28 } : { x: "0%", y: "0%", scale: 1, borderRadius: 0 }}
        transition={spring}
        className="h-full overflow-hidden bg-background"
      >
        {children}
      </motion.div>
      <AnimatePresence>
        {side && (
          <motion.div key="dark" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25 }} onClick={onClose} className="absolute inset-0 z-10 cursor-pointer bg-black/35" />
        )}
        {side && (
          <motion.div
            key={side}
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            tabIndex={-1}
            onKeyDown={key}
            initial={reduce ? { opacity: 0 } : AWAY[side]}
            animate={{ opacity: 1, x: "0%", y: "0%" }}
            exit={reduce ? { opacity: 0 } : AWAY[side]}
            transition={spring}
            drag={side === "top" || side === "bottom" ? "y" : "x"}
            dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
            dragElastic={{ top: side === "top" ? 0.9 : 0, bottom: side === "bottom" ? 0.9 : 0, left: side === "left" ? 0.9 : 0, right: side === "right" ? 0.9 : 0 }}
            onDragStart={(e) => {
              began.current = e.timeStamp;
            }}
            onDragEnd={thrown}
            className={cn("absolute z-20 flex flex-col bg-popover text-popover-foreground shadow-2xl shadow-black/40 outline-none", PLACE[side])}
          >
            {side === "bottom" && <span aria-hidden="true" className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-foreground/15" />}
            <header className="flex shrink-0 items-center justify-between gap-4 pl-6 pr-4 pt-4">
              <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
                {title}
              </h2>
              <button type="button" aria-label="Close" onClick={onClose} className="grid size-10 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                <X className="size-5" aria-hidden="true" />
              </button>
            </header>
            <div className="min-h-0 overflow-y-auto px-6 pb-6 pt-3">{sheet}</div>
            {side === "top" && <span aria-hidden="true" className="mx-auto mb-2.5 h-1.5 w-11 shrink-0 rounded-full bg-foreground/15" />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
