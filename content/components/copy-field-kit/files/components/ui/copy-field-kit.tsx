"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Copies text and remembers it for a moment, so a button can say so.
 * Falls back to a hidden text area where the clipboard is not allowed, e.g. on plain http.
 */
export function useCopy(resetAfter = 1800) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(
    async (text: string) => {
      let ok = true;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.cssText = "position:fixed;opacity:0";
        document.body.append(area);
        area.select();
        ok = document.execCommand("copy");
        area.remove();
      }
      setState(ok ? "copied" : "failed");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setState("idle"), resetAfter);
      return ok;
    },
    [resetAfter],
  );
  return { state, copy };
}

/** Two sheets of paper that fold into a tick. */
function CopyMark({ done }: { done: boolean }) {
  const reduce = useReducedMotion();
  const t = { duration: reduce ? 0 : 0.28, ease: "easeOut" as const };
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-[1.125rem]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <motion.rect x="7.5" y="7.5" width="9" height="9" rx="2" initial={false} animate={{ opacity: done ? 0 : 1, x: done ? -2 : 0, y: done ? -2 : 0 }} transition={t} />
      <motion.path d="M12.5 4.8A1.8 1.8 0 0 0 11 3.5H5.5a2 2 0 0 0-2 2V11a1.8 1.8 0 0 0 1.3 1.5" initial={false} animate={{ opacity: done ? 0 : 1, x: done ? 2 : 0, y: done ? 2 : 0 }} transition={t} />
      <motion.path d="m4.5 10.5 3.6 3.6 7.4-8" initial={false} animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }} transition={{ ...t, delay: done && !reduce ? 0.08 : 0 }} />
    </svg>
  );
}

export interface CopyFieldProps {
  label: string;
  /** What lands on the clipboard. */
  value: string;
  /** Hides the middle of the value until the eye is pressed. The copy is always complete. */
  secret?: boolean;
  /** Drawn in front of the value, e.g. "$" or an icon. */
  prefix?: ReactNode;
  className?: string;
}

/** One line of text with a copy button. A light runs over the value when it has been copied. */
export default function CopyField({ label, value, secret = false, prefix, className }: CopyFieldProps) {
  const reduce = useReducedMotion();
  const { state, copy } = useCopy();
  const [shown, setShown] = useState(!secret);
  const done = state === "copied";
  const text = shown ? value : `${value.slice(0, 7)}${"•".repeat(14)}${value.slice(-4)}`;

  return (
    <div className={cn("grid gap-1.5", className)}>
      <p className="text-sm font-medium">{label}</p>
      <div className="relative flex h-12 items-center gap-1 overflow-hidden rounded-xl border bg-background pl-4 pr-1.5">
        {prefix && (
          <span aria-hidden="true" className="mr-1.5 shrink-0 select-none font-mono text-sm text-muted-foreground">
            {prefix}
          </span>
        )}
        <code className="min-w-0 flex-1 truncate font-mono text-sm">
          {shown ? text : <><span className="sr-only">Hidden, ends in {value.slice(-4)}</span><span aria-hidden="true">{text}</span></>}
        </code>
        {secret && (
          <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? `Hide ${label}` : `Show ${label}`} className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {shown ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
          </button>
        )}
        <button
          type="button"
          onClick={() => copy(value)}
          aria-label={`Copy ${label}`}
          className={cn("inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", done ? "bg-foreground text-background" : "bg-muted hover:bg-accent")}
        >
          <CopyMark done={done} />
          <span className="hidden sm:inline">{done ? "Copied" : state === "failed" ? "Press Ctrl C" : "Copy"}</span>
        </button>
        <AnimatePresence>
          {done && !reduce && <motion.span aria-hidden="true" initial={{ x: "-100%" }} animate={{ x: "100%" }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: "easeOut" }} className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-foreground/10 to-transparent" />}
        </AnimatePresence>
        <span role="status" className="sr-only">
          {done ? `${label} copied` : ""}
        </span>
      </div>
    </div>
  );
}

export interface CopySwatchProps {
  name: string;
  /** Hex colour, also what is copied. */
  color: string;
  /** Text colour that reads on it. */
  ink?: string;
}

/** A paint chip: press it and its code is on the clipboard. */
export function CopySwatch({ name, color, ink = "#fff" }: CopySwatchProps) {
  const { state, copy } = useCopy();
  const done = state === "copied";
  return (
    <button
      type="button"
      onClick={() => copy(color)}
      aria-label={`Copy ${name}, ${color}`}
      style={{ background: color, color: ink }}
      className="group flex aspect-[4/5] min-w-0 flex-col justify-between rounded-xl p-3 text-left ring-1 ring-inset ring-black/10 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none"
    >
      <span className={cn("self-end transition-opacity", done ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100")}>
        <CopyMark done={done} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{name}</span>
        <span className="block truncate font-mono text-xs opacity-80" role="status">
          {done ? "Copied" : color}
        </span>
      </span>
    </button>
  );
}
