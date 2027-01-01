"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CornerDownLeft,
  CreditCard,
  FileText,
  FolderPlus,
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  Settings,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  icon?: LucideIcon;
  /** Extra words that should match, e.g. synonyms. */
  keywords?: string[];
  /** Shortcut hint shown on the right, e.g. ["G", "D"]. */
  shortcut?: string[];
  hint?: string;
}

export interface QuickJumpCommandPaletteProps {
  items?: CommandItem[];
  placeholder?: string;
  /** Text on the trigger button. */
  triggerLabel?: string;
  defaultOpen?: boolean;
  /** Keep the overlay inside the nearest positioned parent instead of the whole viewport. */
  contained?: boolean;
  /** Listen for Cmd+K / Ctrl+K on the window. */
  hotkey?: boolean;
  onSelect?: (item: CommandItem) => void;
  className?: string;
}

const DEFAULT_ITEMS: CommandItem[] = [
  { id: "dash", label: "Go to Dashboard", group: "Navigation", icon: LayoutDashboard, shortcut: ["G", "D"], keywords: ["home", "overview"] },
  { id: "docs", label: "Open Documents", group: "Navigation", icon: FileText, shortcut: ["G", "F"], keywords: ["files"] },
  { id: "team", label: "View Team", group: "Navigation", icon: Users, shortcut: ["G", "T"], keywords: ["members", "people"] },
  { id: "new-project", label: "Create Project", group: "Actions", icon: FolderPlus, shortcut: ["⌘", "N"], keywords: ["new", "add"] },
  { id: "invite", label: "Invite Teammate", group: "Actions", icon: UserPlus, keywords: ["add", "member", "email"] },
  { id: "theme", label: "Toggle Dark Mode", group: "Actions", icon: Moon, shortcut: ["⌘", "J"], keywords: ["theme", "light", "appearance"] },
  { id: "billing", label: "Billing and Invoices", group: "Settings", icon: CreditCard, keywords: ["payment", "plan", "card"] },
  { id: "prefs", label: "Preferences", group: "Settings", icon: Settings, shortcut: ["⌘", ","], keywords: ["settings", "profile"] },
  { id: "logout", label: "Log Out", group: "Settings", icon: LogOut, keywords: ["sign out", "exit"] },
];

/** Subsequence fuzzy match. Returns a score (higher is better) and matched character positions, or null. */
function fuzzy(query: string, text: string): { score: number; hits: number[] } | null {
  if (!query) return { score: 0, hits: [] };
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  const hits: number[] = [];
  let score = 0;
  let ti = 0;
  let prev = -2;
  for (const ch of q) {
    if (ch === " ") continue;
    const found = t.indexOf(ch, ti);
    if (found === -1) return null;
    hits.push(found);
    score += found === prev + 1 ? 6 : 1;
    if (found === 0 || t[found - 1] === " ") score += 4;
    prev = found;
    ti = found + 1;
  }
  return { score: score - t.length * 0.05, hits };
}

function Highlight({ text, hits }: { text: string; hits: number[] }) {
  if (!hits.length) return <>{text}</>;
  const set = new Set(hits);
  return (
    <>
      {text.split("").map((c, i) =>
        set.has(i) ? (
          <mark key={i} className="bg-transparent font-semibold text-foreground">
            {c}
          </mark>
        ) : (
          <span key={i}>{c}</span>
        ),
      )}
    </>
  );
}

/** A Cmd+K command palette with fuzzy search, grouped results, match highlighting and full keyboard control. */
export default function QuickJumpCommandPalette({
  items = DEFAULT_ITEMS,
  placeholder = "Type a command or search...",
  triggerLabel = "Search or jump to...",
  defaultOpen = false,
  contained = false,
  hotkey = true,
  onSelect,
  className,
}: QuickJumpCommandPaletteProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [isMac, setIsMac] = useState(true);
  const [grabFocus, setGrabFocus] = useState(false);
  const reduce = useReducedMotion();
  const base = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);

  const results = useMemo(() => {
    const scored = items
      .map((item) => {
        const m = fuzzy(query, item.label);
        const kw = m ? null : (item.keywords ?? []).map((k) => fuzzy(query, k)).find(Boolean);
        const hit = m ?? (kw ? { score: kw.score - 3, hits: [] } : null);
        return hit ? { item, ...hit } : null;
      })
      .filter((x): x is { item: CommandItem; score: number; hits: number[] } => x !== null);
    if (query) scored.sort((a, b) => b.score - a.score);
    const groups: { name: string; rows: ((typeof scored)[number] & { index: number })[] }[] = [];
    for (const r of scored) {
      const g = groups.find((x) => x.name === r.item.group);
      if (g) g.rows.push({ ...r, index: 0 });
      else groups.push({ name: r.item.group, rows: [{ ...r, index: 0 }] });
    }
    let n = 0;
    for (const g of groups) for (const r of g.rows) r.index = n++;
    return { flat: groups.flatMap((g) => g.rows), groups };
  }, [items, query]);

  const openPalette = () => {
    setQuery("");
    setActive(0);
    setGrabFocus(true);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const id = requestAnimationFrame(() => setIsMac(mac));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuery("");
        setActive(0);
        setGrabFocus(true);
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey]);

  const choose = (item: CommandItem | undefined) => {
    if (!item) return;
    onSelect?.(item);
    close();
  };

  const move = (next: number) => {
    const count = results.flat.length;
    if (!count) return;
    const i = (next + count) % count;
    setActive(i);
    optionRefs.current[i]?.scrollIntoView({ block: "nearest" });
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(active + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(active - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      move(0);
    } else if (e.key === "End") {
      e.preventDefault();
      move(results.flat.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results.flat[active]?.item);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      e.preventDefault();
    }
  };

  const mod = isMac ? "⌘" : "Ctrl";
  const activeId = results.flat[active] ? `${base}-o-${active}` : undefined;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openPalette}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "inline-flex h-10 w-full max-w-xs items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm text-muted-foreground shadow-sm transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          className,
        )}
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 truncate text-left">{triggerLabel}</span>
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] font-medium">{mod} K</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className={cn("z-50 flex items-start justify-center p-4 pt-[12vh]", contained ? "absolute inset-0 pt-12" : "fixed inset-0")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.15 }}
          >
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={close} aria-hidden />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              onKeyDown={onKey}
              initial={reduce ? false : { opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-border px-4">
                <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <input
                  autoFocus={grabFocus}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  placeholder={placeholder}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={`${base}-list`}
                  aria-activedescendant={activeId}
                  aria-autocomplete="list"
                  aria-label="Search commands"
                  className="h-14 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:block">ESC</kbd>
              </div>

              <ul id={`${base}-list`} role="listbox" aria-label="Commands" className="max-h-[min(360px,50vh)] overflow-y-auto overscroll-contain p-2">
                {results.flat.length === 0 && (
                  <li className="px-3 py-10 text-center text-sm text-muted-foreground" role="presentation">
                    No results for &ldquo;{query}&rdquo;
                  </li>
                )}
                {results.groups.map((g) => (
                  <li key={g.name} role="presentation">
                    <p className="px-2 pt-2 pb-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase" aria-hidden>
                      {g.name}
                    </p>
                    <ul role="group" aria-label={g.name}>
                      {g.rows.map((r) => {
                        const i = r.index;
                        const Icon = r.item.icon ?? ArrowRight;
                        const selected = i === active;
                        return (
                          <li
                            key={r.item.id}
                            id={`${base}-o-${i}`}
                            ref={(el) => {
                              optionRefs.current[i] = el;
                            }}
                            role="option"
                            aria-selected={selected}
                            onMouseMove={() => active !== i && setActive(i)}
                            onClick={() => choose(r.item)}
                            className={cn(
                              "relative flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-muted-foreground select-none",
                              selected && "text-foreground",
                            )}
                          >
                            {selected && (
                              <motion.span
                                layoutId={reduce ? undefined : `${base}-hl`}
                                className="absolute inset-0 rounded-lg bg-accent"
                                transition={{ type: "spring", stiffness: 500, damping: 38 }}
                                aria-hidden
                              />
                            )}
                            <span className={cn("relative flex size-7 items-center justify-center rounded-md border border-border bg-background", selected && "border-primary/30")}>
                              <Icon className="size-3.5" aria-hidden />
                            </span>
                            <span className="relative flex-1 truncate">
                              <Highlight text={r.item.label} hits={r.hits} />
                            </span>
                            {r.item.shortcut && (
                              <span className="relative hidden gap-1 sm:flex" aria-hidden>
                                {r.item.shortcut.map((k) => (
                                  <kbd key={k} className="min-w-5 rounded border border-border bg-background px-1 text-center font-mono text-[10px] leading-5">
                                    {k === "⌘" ? mod : k}
                                  </kbd>
                                ))}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/40 px-4 py-2.5 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border border-border bg-background px-1 font-mono">↑</kbd>
                    <kbd className="rounded border border-border bg-background px-1 font-mono">↓</kbd>
                    navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border border-border bg-background px-1">
                      <CornerDownLeft className="size-3" aria-hidden />
                    </kbd>
                    select
                  </span>
                </span>
                <span className="tabular-nums" aria-live="polite">
                  {results.flat.length} result{results.flat.length === 1 ? "" : "s"}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
