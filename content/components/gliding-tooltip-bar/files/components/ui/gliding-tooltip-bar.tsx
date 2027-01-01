"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TooltipTool {
  id: string;
  label: string;
  icon: ReactNode;
  /** Keys shown next to the name, e.g. ["⌘", "Z"]. */
  keys?: string[];
  /** A thin line is drawn before this tool. */
  divider?: boolean;
}

export interface GlidingTooltipBarProps {
  tools: TooltipTool[];
  /** Name of the toolbar for screen readers. */
  label: string;
  value?: string;
  defaultValue?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

/**
 * A toolbar with one tooltip for all of its buttons. It opens over the first icon you point at and
 * then slides from icon to icon, stretching to fit each name, instead of blinking on and off.
 */
export default function GlidingTooltipBar({ tools, label, value: outer, defaultValue, onSelect, className }: GlidingTooltipBarProps) {
  const reduce = useReducedMotion();
  const [inner, setInner] = useState(defaultValue ?? tools[0]?.id);
  const [tip, setTip] = useState<{ i: number; x: number; w: number; arrow: number } | null>(null);
  const [stop, setStop] = useState(0);
  const bar = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const names = useRef<(HTMLSpanElement | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const value = outer ?? inner;

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (i: number) => {
    clearTimeout(timer.current);
    const b = buttons.current[i];
    const box = bar.current;
    if (!b || !box) return;
    const w = Math.ceil(names.current[i]?.offsetWidth ?? 80);
    const mid = b.offsetLeft + b.offsetWidth / 2;
    // Keep the bubble over the bar, so it never leaves a narrow screen. The arrow stays on the icon.
    const x = w > box.offsetWidth ? (box.offsetWidth - w) / 2 : Math.min(box.offsetWidth - w, Math.max(0, mid - w / 2));
    setTip({ i, x, w, arrow: mid - x });
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTip(null), 140);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") return setTip(null);
    const n = tools.length;
    const to = { ArrowRight: (stop + 1) % n, ArrowLeft: (stop - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setStop(to);
    buttons.current[to]?.focus();
  };

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 520, damping: 38 };
  const content = (t: TooltipTool) => (
    <>
      {t.label}
      {t.keys?.map((k) => (
        <kbd key={k} className="grid h-5 min-w-5 place-items-center rounded bg-background/20 px-1 font-sans text-[11px]">
          {k}
        </kbd>
      ))}
    </>
  );

  return (
    <div className={cn("relative inline-block", className)}>
      <div ref={bar} role="toolbar" aria-label={label} onKeyDown={onKey} onPointerLeave={hide} className="relative flex items-center gap-0.5 rounded-2xl border bg-background p-1.5 shadow-lg shadow-black/5">
        {tools.map((t, i) => (
          <span key={t.id} className="contents">
            {t.divider && <span aria-hidden="true" className="mx-1 h-6 w-px bg-border" />}
            <button
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              aria-label={t.label}
              aria-keyshortcuts={t.keys?.join("+")}
              aria-pressed={value === t.id}
              tabIndex={i === stop ? 0 : -1}
              onPointerEnter={(e) => e.pointerType !== "touch" && show(i)}
              onFocus={() => {
                setStop(i);
                show(i);
              }}
              onBlur={hide}
              onClick={() => {
                if (outer === undefined) setInner(t.id);
                onSelect?.(t.id);
              }}
              className="relative grid size-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-background [&_svg]:size-[1.15rem]"
            >
              {value === t.id && <span aria-hidden="true" className="absolute inset-0 rounded-xl bg-foreground" />}
              <span className="relative">{t.icon}</span>
            </button>
          </span>
        ))}
      </div>

      {/* Every name at its real size, to know how wide the bubble has to be. */}
      <div aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 h-0 overflow-hidden">
        {tools.map((t, i) => (
          <span
            key={t.id}
            ref={(el) => {
              names.current[i] = el;
            }}
            className="flex w-max items-center gap-1.5 whitespace-nowrap px-3 text-sm font-medium"
          >
            {content(t)}
          </span>
        ))}
      </div>

      <AnimatePresence>
        {tip && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, y: reduce ? 0 : 6, x: tip.x, width: tip.w }}
            animate={{ opacity: 1, y: 0, x: tip.x, width: tip.w }}
            exit={{ opacity: 0, y: reduce ? 0 : 4 }}
            transition={spring}
            className="pointer-events-none absolute bottom-full left-0 mb-3 h-9 rounded-xl bg-foreground text-sm font-medium text-background shadow-lg shadow-black/15"
          >
            <span className="absolute inset-0 overflow-hidden rounded-xl">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={tip.i}
                  initial={{ opacity: 0, filter: reduce ? "none" : "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: reduce ? "none" : "blur(4px)" }}
                  transition={{ duration: 0.16 }}
                  className="absolute inset-y-0 left-0 flex w-max items-center gap-1.5 whitespace-nowrap px-3"
                >
                  {content(tools[tip.i])}
                </motion.span>
              </AnimatePresence>
            </span>
            <motion.span initial={false} animate={{ x: tip.arrow - 5 }} transition={spring} className="absolute -bottom-1 left-0 size-2.5">
              <span className="block size-full rotate-45 rounded-[2px] bg-foreground" />
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
