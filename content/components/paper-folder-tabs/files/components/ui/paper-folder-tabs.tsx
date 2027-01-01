"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface PaperFolder {
  id: string;
  label: string;
  /** Colour of the folder; pick light ones, the name is written on it in dark ink. */
  color: string;
  /** Small number on the tab, e.g. how many papers are inside. */
  count?: number;
  content: ReactNode;
}

export interface PaperFolderTabsProps {
  folders: PaperFolder[];
  label: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}

/** The rounded ear of a manila folder, stretched to the width of its name. */
function Ear({ color, dim }: { color: string; dim: boolean }) {
  return (
    <span aria-hidden="true" className={cn("absolute inset-0 flex transition-[filter] duration-200", dim && "brightness-[.93] group-hover:brightness-100")}>
      <svg viewBox="0 0 26 48" className="h-full w-[18px] shrink-0 sm:w-[26px]" preserveAspectRatio="none" fill={color}>
        <path d="M0 48C9 48 9 0 24 0h2.5v48z" />
      </svg>
      <span className="-mx-px flex-1" style={{ background: color }} />
      <svg viewBox="0 0 26 48" className="h-full w-[18px] shrink-0 -scale-x-100 sm:w-[26px]" preserveAspectRatio="none" fill={color}>
        <path d="M0 48C9 48 9 0 24 0h2.5v48z" />
      </svg>
    </span>
  );
}

/**
 * Tabs shaped like the folders in a filing drawer. The folder you pick comes to the front and
 * its paper slides up out of it. Arrow keys flip through them.
 */
export default function PaperFolderTabs({ folders, label, defaultValue, onValueChange, className }: PaperFolderTabsProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [value, setValue] = useState(defaultValue ?? folders[0].id);
  const at = Math.max(0, folders.findIndex((f) => f.id === value));
  const front = folders[at];

  const choose = (i: number, focus = false) => {
    setValue(folders[i].id);
    onValueChange?.(folders[i].id);
    if (focus) tabs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const n = folders.length;
    const to = { ArrowRight: (at + 1) % n, ArrowLeft: (at - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    choose(to, true);
  };

  return (
    <div className={cn("w-full text-[#24211c]", className)}>
      <div role="tablist" aria-label={label} onKeyDown={onKey} className="flex pl-1 pr-4 sm:pl-3">
        {folders.map((f, i) => {
          const on = i === at;
          return (
            <motion.button
              key={f.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-t-${f.id}`}
              aria-selected={on}
              aria-controls={`${id}-p`}
              tabIndex={on ? 0 : -1}
              onClick={() => choose(i)}
              initial={false}
              animate={{ y: on ? 0 : 7 }}
              whileHover={on || reduce ? undefined : { y: 3 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 30 }}
              style={{ zIndex: on ? 20 : 10 - Math.abs(i - at) }}
              className="group relative -ml-2 h-12 min-w-0 px-4 text-[13px] font-semibold first:ml-0 focus-visible:outline-none sm:-ml-3 sm:px-8 sm:text-sm sm:first:ml-0"
            >
              <Ear color={f.color} dim={!on} />
              <span className="relative flex items-center gap-2 rounded px-1 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[#24211c]">
                <span className="truncate">{f.label}</span>
                {f.count !== undefined && <span className="hidden text-xs tabular-nums opacity-60 sm:inline">{f.count}</span>}
              </span>
            </motion.button>
          );
        })}
      </div>

      <motion.div
        id={`${id}-p`}
        role="tabpanel"
        aria-labelledby={`${id}-t-${front.id}`}
        initial={false}
        animate={{ backgroundColor: front.color }}
        transition={{ duration: reduce ? 0 : 0.2 }}
        className="relative z-20 overflow-hidden rounded-2xl p-2.5 pt-3 shadow-xl shadow-black/10 sm:rounded-3xl sm:p-4 sm:pt-5"
      >
        <motion.div
          key={front.id}
          initial={reduce ? false : { y: 90, rotate: at % 2 ? 1.2 : -1.2 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="rounded-lg bg-white p-5 shadow-[0_1px_2px_rgb(0_0_0/.12),0_8px_24px_-12px_rgb(0_0_0/.25)] sm:rounded-xl sm:p-7"
        >
          {front.content}
        </motion.div>
      </motion.div>
    </div>
  );
}
