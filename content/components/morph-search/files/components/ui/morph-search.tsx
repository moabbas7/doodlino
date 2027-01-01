"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULTS = ["Corbel Sales Dashboard", "Liquid Glass Button", "Dynamic Island", "Theme Reveal Toggle", "Split-Flap Text", "Orbit CTA", "Ring Stats"];

export interface MorphSearchProps {
  /** Things to suggest while typing. */
  suggestions?: string[];
  placeholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
}

/** A round search button that springs open into a full search field with live, keyboard-navigable suggestions. */
export function MorphSearch({ suggestions = DEFAULTS, placeholder = "Search components…", onSearch, className }: MorphSearchProps) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => (q ? suggestions.filter((s) => s.toLowerCase().includes(q.toLowerCase())).slice(0, 5) : suggestions.slice(0, 4)),
    [q, suggestions],
  );

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => input.current?.focus(), 120);
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);

  const choose = (value: string) => {
    setPicked(value);
    setQ(value);
    onSearch?.(value);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHi((h) => Math.min(results.length - 1, h + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((h) => Math.max(0, h - 1));
    } else if (e.key === "Enter") {
      choose(results[hi] ?? q);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const mark = (s: string) => {
    const i = q ? s.toLowerCase().indexOf(q.toLowerCase()) : -1;
    if (i < 0) return s;
    return (
      <>
        {s.slice(0, i)}
        <mark className="rounded-sm bg-foreground/10 text-foreground">{s.slice(i, i + q.length)}</mark>
        {s.slice(i + q.length)}
      </>
    );
  };

  return (
    <div ref={root} className={cn("relative flex h-14 w-full max-w-md justify-center", className)}>
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        className={cn("relative z-10 flex h-14 items-center overflow-hidden border bg-card shadow-sm", open ? "w-full" : "w-14")}
        style={{ borderRadius: 28 }}
      >
        {!open ? (
          <motion.button
            layout="position"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open search"
            whileTap={{ scale: 0.9 }}
            className="grid size-14 shrink-0 place-items-center outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="size-5" />
          </motion.button>
        ) : (
          <>
            <motion.span layout="position" className="grid size-14 shrink-0 place-items-center text-muted-foreground">
              <Search className="size-5" />
            </motion.span>
            <motion.input
              ref={input}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.1 } }}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setHi(0);
              }}
              onKeyDown={onKey}
              placeholder={placeholder}
              role="combobox"
              aria-expanded
              aria-controls="morph-search-list"
              aria-activedescendant={results[hi] ? `ms-${hi}` : undefined}
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
            />
            <motion.button
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1, transition: { delay: 0.15 } }}
              type="button"
              onClick={() => (q ? setQ("") : setOpen(false))}
              aria-label={q ? "Clear search" : "Close search"}
              className="mr-3 grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </motion.button>
          </>
        )}
      </motion.div>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.ul
            id="morph-search-list"
            role="listbox"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute top-16 right-0 left-0 z-20 overflow-hidden rounded-2xl border bg-card p-1.5 shadow-lg"
          >
            {results.map((r, i) => (
              <li
                key={r}
                id={`ms-${i}`}
                role="option"
                aria-selected={i === hi}
                onPointerEnter={() => setHi(i)}
                onClick={() => choose(r)}
                className="relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm"
              >
                {i === hi && <motion.span layoutId="ms-hi" className="absolute inset-0 rounded-xl bg-muted" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <Search className="relative size-4 text-muted-foreground" />
                <span className="relative flex-1 truncate">{mark(r)}</span>
                {i === hi && <CornerDownLeft className="relative size-3.5 text-muted-foreground" />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {picked && !open && (
          <motion.p
            key={picked}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-16 text-sm text-muted-foreground"
          >
            Searching for <span className="font-medium text-foreground">{picked}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MorphSearch;
