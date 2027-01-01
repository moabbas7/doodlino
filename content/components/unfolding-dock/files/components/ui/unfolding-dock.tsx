"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DockTool {
  id: string;
  label: string;
  icon: LucideIcon;
  /** What the dock unfolds to show. */
  panel: ReactNode;
  /** Size of the panel in pixels. */
  width?: number;
  height?: number;
  /** A dot that says something is going on, even while the panel is shut. */
  live?: boolean;
}
export interface UnfoldingDockProps {
  tools: DockTool[];
  /** Name of the dock for screen readers. */
  label: string;
  defaultOpen?: string;
  className?: string;
}

/**
 * A dock that is also the window: press a tool and the bar itself unfolds upwards to hold it.
 * Move to another tool and it changes shape. Escape or a click outside folds it down again.
 */
export default function UnfoldingDock({ tools, label, defaultOpen, className }: UnfoldingDockProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null);
  const at = tools.findIndex((t) => t.id === open);
  const tool = tools[at];
  const bar = tools.length * 52 + 12;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 36 };

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(null);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  return (
    <motion.div
      ref={root}
      role="group"
      aria-label={label}
      initial={false}
      animate={{ width: Math.max(bar, tool ? (tool.width ?? 320) : 0) }}
      transition={spring}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        document.getElementById(`${id}-${open}`)?.focus();
        setOpen(null);
      }}
      className={cn("max-w-[calc(100vw-2rem)] overflow-hidden rounded-[28px] border bg-popover text-popover-foreground shadow-2xl shadow-black/15", className)}
    >
      <motion.div initial={false} animate={{ height: tool ? (tool.height ?? 220) : 0 }} transition={spring} className="relative overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          {tool && (
            <motion.div
              key={tool.id}
              id={`${id}-panel`}
              role="region"
              aria-label={tool.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: reduce ? 0 : 0.18 }}
              style={{ height: tool.height ?? 220 }}
              className="w-full"
            >
              {tool.panel}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <div className={cn("flex justify-center gap-1 p-1.5 transition-colors", tool && "border-t")}>
        {tools.map((t) => {
          const on = t.id === open;
          return (
            <button
              key={t.id}
              id={`${id}-${t.id}`}
              type="button"
              aria-label={t.label}
              title={t.label}
              aria-expanded={on}
              aria-controls={on ? `${id}-panel` : undefined}
              onClick={() => setOpen(on ? null : t.id)}
              className={cn("relative grid size-12 place-items-center rounded-[22px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", on ? "text-background" : "text-muted-foreground hover:text-foreground")}
            >
              {on && <motion.span layoutId={`${id}-on`} transition={spring} className="absolute inset-0 rounded-[22px] bg-foreground" />}
              <motion.span whileHover={reduce ? undefined : { y: -2 }} whileTap={{ scale: 0.88 }} className="relative">
                <t.icon className="size-5" aria-hidden="true" />
              </motion.span>
              {t.live && !on && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[#ff5a3c]" />}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
