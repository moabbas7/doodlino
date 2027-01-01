"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy, RefreshCw, Share2, ThumbsDown, ThumbsUp, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MessageAction {
  id: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Icon and label shown briefly after the action runs, e.g. a check after copying. */
  done?: { label: string; icon: ComponentType<SVGProps<SVGSVGElement>> };
  /** Stays on once pressed (like a thumbs up). Actions in the same group switch each other off. */
  toggle?: string;
  onAction?: (active: boolean) => void;
}

export interface MessageActionBarProps {
  actions?: MessageAction[];
  className?: string;
}

export const DEFAULT_ACTIONS: MessageAction[] = [
  { id: "copy", label: "Copy", icon: Copy, done: { label: "Copied", icon: Check } },
  { id: "up", label: "Good response", icon: ThumbsUp, toggle: "rating" },
  { id: "down", label: "Bad response", icon: ThumbsDown, toggle: "rating" },
  { id: "read", label: "Read aloud", icon: Volume2, toggle: "audio" },
  { id: "retry", label: "Regenerate", icon: RefreshCw },
  { id: "share", label: "Share", icon: Share2, done: { label: "Link copied", icon: Check } },
];

/** The small row of icon buttons under a chat message, with tooltips, toggles and a brief "done" state. */
export default function MessageActionBar({ actions = DEFAULT_ACTIONS, className }: MessageActionBarProps) {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const [flash, setFlash] = useState<string | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [spin, setSpin] = useState(0);
  const reduce = useReducedMotion();

  const run = (a: MessageAction) => {
    if (a.toggle) {
      const next = !on[a.id];
      setOn((cur) => {
        const n = { ...cur };
        for (const o of actions) if (o.toggle === a.toggle) n[o.id] = false;
        n[a.id] = next;
        return n;
      });
      a.onAction?.(next);
      return;
    }
    if (a.id === "retry") setSpin((s) => s + 1);
    if (a.done) {
      setFlash(a.id);
      setTimeout(() => setFlash((f) => (f === a.id ? null : f)), 1500);
    }
    a.onAction?.(true);
  };

  return (
    <div role="toolbar" aria-label="Message actions" className={cn("inline-flex items-center gap-0.5", className)}>
      {actions.map((a) => {
        const done = flash === a.id && a.done;
        const Icon = done ? a.done!.icon : a.icon;
        const label = done ? a.done!.label : a.label;
        const pressed = a.toggle ? Boolean(on[a.id]) : undefined;
        return (
          <div key={a.id} className="relative">
            <button
              type="button"
              aria-label={label}
              aria-pressed={pressed}
              onClick={() => run(a)}
              onMouseEnter={() => setTip(a.id)}
              onMouseLeave={() => setTip(null)}
              onFocus={() => setTip(a.id)}
              onBlur={() => setTip(null)}
              className={cn("grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", pressed && "bg-muted text-foreground")}
            >
              <motion.span
                key={a.id === "retry" ? spin : done ? "done" : "idle"}
                initial={reduce ? false : a.id === "retry" ? { rotate: -180 } : { scale: 0.6, opacity: 0 }}
                animate={{ rotate: 0, scale: pressed ? 1.1 : 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 22 }}
                className="grid"
              >
                <Icon className={cn("size-4", pressed && (a.id === "up" || a.id === "down") && "fill-current")} aria-hidden="true" />
              </motion.span>
            </button>
            <AnimatePresence>
              {tip === a.id && (
                <motion.span role="tooltip" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="pointer-events-none absolute left-1/2 top-full z-10 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background">
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
