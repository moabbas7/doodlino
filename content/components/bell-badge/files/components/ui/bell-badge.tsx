"use client";

import { useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { Bell, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const SAMPLE = [
  { who: "Ayesha", what: "booked Tuesday 5:00 pm" },
  { who: "Stripe", what: "paid invoice #1042" },
  { who: "Omar", what: "left a 5-star review" },
  { who: "Sana", what: "asked about pricing" },
  { who: "Bilal", what: "cancelled Friday 11:30" },
];

export interface BellBadgeProps {
  /** Unread count to start with. */
  initial?: number;
  className?: string;
}

/**
 * A notification bell: the bell swings when something new lands, the badge pops and rolls
 * to the new number, and the panel lists items with a mark-all-read action.
 */
export function BellBadge({ initial = 2, className }: BellBadgeProps) {
  const [items, setItems] = useState(() => SAMPLE.slice(0, initial).map((s, i) => ({ ...s, id: i, unread: true })));
  const [open, setOpen] = useState(false);
  const bell = useAnimationControls();
  const unread = items.filter((i) => i.unread).length;

  const ring = () => {
    bell.start({ rotate: [0, -22, 18, -12, 8, -4, 0], transition: { duration: 0.8, ease: "easeInOut" } });
  };

  const simulate = () => {
    setItems((list) => {
      const s = SAMPLE[list.length % SAMPLE.length];
      return [{ ...s, id: Date.now(), unread: true }, ...list].slice(0, 6);
    });
    ring();
  };

  return (
    <div className={cn("flex flex-col items-center gap-6", className)}>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={`Notifications, ${unread} unread`}
          aria-expanded={open}
          className="relative grid size-14 place-items-center rounded-2xl border bg-card shadow-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          <motion.span animate={bell} style={{ originY: 0.1 }} className="grid place-items-center">
            <Bell className="size-6" />
          </motion.span>
          <AnimatePresence>
            {unread > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 600, damping: 18 }}
                className="absolute -top-1.5 -right-1.5 flex h-6 min-w-6 items-center justify-center overflow-hidden rounded-full bg-[#ef4444] px-1.5 text-xs font-bold text-white ring-[3px] ring-background"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={unread}
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="tabular-nums"
                  >
                    {unread > 9 ? "9+" : unread}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              style={{ originX: 0.5, originY: 0 }}
              className="absolute top-16 left-1/2 z-20 w-80 -translate-x-1/2 rounded-2xl border bg-card p-2 shadow-xl"
            >
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="text-sm font-semibold">Notifications</span>
                <button
                  type="button"
                  onClick={() => setItems((l) => l.map((i) => ({ ...i, unread: false })))}
                  disabled={!unread}
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                >
                  <CheckCheck className="size-3.5" /> Mark all read
                </button>
              </div>
              <ul className="max-h-72 overflow-auto">
                <AnimatePresence initial={false}>
                  {items.map((n) => (
                    <motion.li
                      key={n.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setItems((l) => l.map((i) => (i.id === n.id ? { ...i, unread: false } : i)))}
                        className="flex w-full items-start gap-3 rounded-xl px-2 py-2.5 text-left text-sm transition-colors hover:bg-muted"
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">{n.who[0]}</span>
                        <span className="flex-1">
                          <span className="font-medium">{n.who}</span> <span className="text-muted-foreground">{n.what}</span>
                        </span>
                        <motion.span
                          animate={{ scale: n.unread ? 1 : 0 }}
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-[#3b82f6]"
                          aria-label={n.unread ? "unread" : undefined}
                        />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {items.length === 0 && <li className="px-2 py-6 text-center text-sm text-muted-foreground">You are all caught up.</li>}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={simulate}
        className="rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent"
      >
        Send a test notification
      </button>
    </div>
  );
}

export default BellBadge;
