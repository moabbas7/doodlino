"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BarChart3,
  CornerDownLeft,
  FileText,
  Globe,
  PlaneTakeoff,
  Search,
  Send,
  Video,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface SearchAction {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  /** Small text on the right, e.g. "Command" or "⌘P". */
  hint?: string;
  /** Extra words that should also match. */
  keywords?: string[];
}

export interface QuickActionSearchBarProps {
  actions?: SearchAction[];
  placeholder?: string;
  label?: string;
  onSelect?: (action: SearchAction) => void;
  /** Listen for ⌘K / Ctrl+K anywhere on the page to focus the bar. */
  hotkey?: boolean;
  /** Keep the results open from the start (handy for previews). */
  defaultOpen?: boolean;
  className?: string;
}

const DEFAULT_ACTIONS: SearchAction[] = [
  { id: "book", label: "Book tickets", description: "Flights and trains", icon: PlaneTakeoff, hint: "Operator", keywords: ["travel", "flight"] },
  { id: "summary", label: "Summarize", description: "Condense a long doc", icon: BarChart3, hint: "AI", keywords: ["ai", "tl;dr"] },
  { id: "screen", label: "Screen studio", description: "Record your screen", icon: Video, hint: "Tool", keywords: ["record", "capture"] },
  { id: "message", label: "Send message", description: "Post to #general", icon: Send, hint: "Chat", keywords: ["chat", "dm"] },
  { id: "notes", label: "New note", description: "Blank page in Notes", icon: FileText, hint: "⌘N", keywords: ["write", "doc"] },
  { id: "translate", label: "Translate", description: "Any language, instantly", icon: Globe, hint: "Command", keywords: ["language"] },
];

/** Subsequence fuzzy score: higher is better, -1 means no match. */
function fuzzy(query: string, text: string) {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (!q) return 0;
  const direct = t.indexOf(q);
  if (direct >= 0) return 1000 - direct;
  let ti = 0;
  let score = 0;
  let streak = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found < 0) return -1;
    streak = found === ti ? streak + 1 : 0;
    score += 10 + streak * 5 - (found - ti);
    ti = found + 1;
  }
  return score;
}

export default function QuickActionSearchBar({
  actions = DEFAULT_ACTIONS,
  placeholder = "What's up?",
  label = "Search actions",
  onSelect,
  hotkey = true,
  defaultOpen = false,
  className,
}: QuickActionSearchBarProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(defaultOpen);
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const id = useId();
  const listId = `${id}-list`;

  const results = useMemo(() => {
    const q = query.trim();
    return actions
      .map((a) => ({ a, s: Math.max(fuzzy(q, a.label), fuzzy(q, [a.description, ...(a.keywords ?? [])].join(" ")) - 200) }))
      .filter((r) => r.s >= 0)
      .sort((x, y) => (q ? y.s - x.s : 0))
      .map((r) => r.a);
  }, [actions, query]);

  const safeActive = Math.min(active, Math.max(results.length - 1, 0));

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey]);

  function choose(a: SearchAction) {
    setPicked(a.label);
    onSelect?.(a);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((safeActive + 1) % Math.max(results.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActive((safeActive - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === "Enter") {
      const a = results[safeActive];
      if (open && a) {
        e.preventDefault();
        choose(a);
      }
    } else if (e.key === "Escape") {
      if (query) setQuery("");
      else {
        setOpen(false);
        inputRef.current?.blur();
      }
    }
  }

  const showList = open && results.length > 0;

  return (
    <div className={cn("relative w-full max-w-xl", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList ? `${id}-opt-${safeActive}` : undefined}
          autoComplete="off"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(defaultOpen)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
            setPicked(null);
          }}
          onKeyDown={onKeyDown}
          className="h-12 w-full rounded-xl border border-input bg-background pr-16 pl-10 text-sm text-foreground shadow-sm transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
        />
        <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 items-center gap-0.5 rounded-md border bg-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground sm:inline-flex">
          ⌘K
        </kbd>
      </div>

      <AnimatePresence>
        {showList && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full z-30 mt-2 origin-top overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-[0_18px_50px_-20px_rgba(0,0,0,0.35)]"
          >
            <ul id={listId} role="listbox" aria-label={label} className="max-h-80 overflow-y-auto p-1.5">
              {results.map((a, i) => {
                const Icon = a.icon ?? Search;
                const isActive = i === safeActive;
                return (
                  <motion.li
                    key={a.id}
                    id={`${id}-opt-${i}`}
                    role="option"
                    aria-selected={isActive}
                    layout={!reduce}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: reduce ? 0 : i * 0.03 }}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(a)}
                    className={cn(
                      "relative flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm",
                      isActive ? "text-accent-foreground" : "text-foreground",
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={reduce ? undefined : `${id}-hl`}
                        className="absolute inset-0 rounded-lg bg-accent"
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                      />
                    )}
                    <span className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-md border bg-background text-muted-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block truncate font-medium">{a.label}</span>
                      {a.description && <span className="block truncate text-xs text-muted-foreground">{a.description}</span>}
                    </span>
                    {a.hint && <span className="relative hidden shrink-0 text-xs text-muted-foreground sm:block">{a.hint}</span>}
                  </motion.li>
                );
              })}
            </ul>
            <div className="flex items-center justify-between gap-2 border-t bg-muted/50 px-3 py-2 text-[11px] text-muted-foreground">
              <span>{picked ? `Ran “${picked}”` : `${results.length} actions`}</span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded border bg-background px-1">↑</kbd>
                <kbd className="rounded border bg-background px-1">↓</kbd> to move
                <kbd className="ml-1 inline-flex items-center rounded border bg-background px-1">
                  <CornerDownLeft className="size-3" aria-hidden />
                </kbd>{" "}
                to run
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {open ? `${results.length} results` : ""}
      </p>
    </div>
  );
}
