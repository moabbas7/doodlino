"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronsUpDown, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ComboOption {
  value: string;
  label: string;
  /** Small secondary text shown on the right, e.g. a region or a count. */
  hint?: string;
  /** Options with the same group are listed under one heading. */
  group?: string;
  disabled?: boolean;
}

export interface SearchableComboSelectProps {
  options?: ComboOption[];
  /** Controlled value. Pass with onChange. */
  value?: string | null;
  /** Initial value when uncontrolled. */
  defaultValue?: string | null;
  onChange?: (value: string | null, option: ComboOption | null) => void;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  helperText?: string;
  /** Show the search field. Defaults to true when there are more than 6 options. */
  searchable?: boolean;
  /** Show a clear button when a value is picked. */
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
}

const DEFAULT_OPTIONS: ComboOption[] = [
  { value: "ams", label: "Amsterdam", hint: "eu-west-2", group: "Europe" },
  { value: "fra", label: "Frankfurt", hint: "eu-central-1", group: "Europe" },
  { value: "lon", label: "London", hint: "eu-west-1", group: "Europe" },
  { value: "sto", label: "Stockholm", hint: "eu-north-1", group: "Europe", disabled: true },
  { value: "iad", label: "Virginia", hint: "us-east-1", group: "North America" },
  { value: "sfo", label: "San Francisco", hint: "us-west-1", group: "North America" },
  { value: "yul", label: "Montréal", hint: "ca-central-1", group: "North America" },
  { value: "sin", label: "Singapore", hint: "ap-southeast-1", group: "Asia Pacific" },
  { value: "nrt", label: "Tokyo", hint: "ap-northeast-1", group: "Asia Pacific" },
  { value: "syd", label: "Sydney", hint: "ap-southeast-2", group: "Asia Pacific" },
];

function highlight(text: string, query: string) {
  if (!query) return text;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-primary/15 px-0.5 text-foreground">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

/** A select with a popover list, live search, grouped options and full keyboard support. */
export default function SearchableComboSelect({
  options = DEFAULT_OPTIONS,
  value,
  defaultValue = null,
  onChange,
  label = "Region",
  placeholder = "Select a region",
  searchPlaceholder = "Search regions…",
  emptyText = "No match found.",
  helperText,
  searchable,
  clearable = true,
  disabled = false,
  className,
}: SearchableComboSelectProps) {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = value !== undefined ? value : inner;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const reduce = useReducedMotion();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const showSearch = searchable ?? options.length > 6;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q) || o.hint?.toLowerCase().includes(q));
  }, [options, query]);

  const current = options.find((o) => o.value === selected) ?? null;

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Focus search (or list) when opening.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => (showSearch ? searchRef.current : listRef.current)?.focus(), 10);
    return () => window.clearTimeout(t);
  }, [open, showSearch]);

  // Keep the active option in view.
  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const openList = () => {
    if (disabled) return;
    setQuery("");
    const idx = options.findIndex((o) => o.value === selected);
    setActive(idx >= 0 ? idx : options.findIndex((o) => !o.disabled));
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const commit = (opt: ComboOption | null) => {
    if (opt?.disabled) return;
    if (value === undefined) setInner(opt?.value ?? null);
    onChange?.(opt?.value ?? null, opt);
  };

  const move = (dir: 1 | -1, from = active) => {
    if (!filtered.length) return;
    let i = from;
    for (let n = 0; n < filtered.length; n++) {
      i = (i + dir + filtered.length) % filtered.length;
      if (!filtered[i].disabled) return setActive(i);
    }
  };

  const onListKey = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        move(-1);
        break;
      case "Home":
        if (!showSearch || e.currentTarget === listRef.current) {
          e.preventDefault();
          move(1, -1);
        }
        break;
      case "End":
        if (!showSearch || e.currentTarget === listRef.current) {
          e.preventDefault();
          move(-1, filtered.length);
        }
        break;
      case "Enter":
        e.preventDefault();
        if (filtered[active]) {
          commit(filtered[active]);
          close();
        }
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  const listId = `${id}-list`;
  const optId = (i: number) => `${id}-opt-${i}`;
  let lastGroup: string | undefined;

  return (
    <div ref={rootRef} className={cn("relative w-full max-w-sm", className)}>
      {label && (
        <label htmlFor={`${id}-trigger`} className="mb-1.5 block text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <div className="relative">
        <button
          ref={triggerRef}
          id={`${id}-trigger`}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-describedby={helperText ? `${id}-help` : undefined}
          disabled={disabled}
          onClick={() => (open ? close() : openList())}
          onKeyDown={(e) => {
            if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
              e.preventDefault();
              openList();
            }
          }}
          className={cn(
            "flex h-11 w-full items-center gap-2 rounded-xl border border-border bg-background pr-10 pl-3.5 text-left text-sm shadow-xs transition-[border-color,box-shadow] outline-none",
            "hover:border-foreground/25 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
            open && "border-foreground/30 ring-4 ring-ring/15",
          )}
        >
          <span className={cn("min-w-0 flex-1 truncate", !current && "text-muted-foreground")}>
            {current ? current.label : placeholder}
          </span>
          {current?.hint && <span className="hidden font-mono text-xs text-muted-foreground sm:inline">{current.hint}</span>}
        </button>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-foreground">
          {clearable && current && !disabled ? null : <ChevronsUpDown className="size-4" aria-hidden />}
        </span>
        {clearable && current && !disabled && (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={() => {
              commit(null);
              triggerRef.current?.focus();
            }}
            className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        )}
      </div>

      {helperText && (
        <p id={`${id}-help`} className="mt-1.5 text-xs text-muted-foreground">
          {helperText}
        </p>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 z-50 mt-2 origin-top overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl shadow-black/10"
          >
            {showSearch && (
              <div className="flex items-center gap-2 border-b border-border px-3">
                <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    const q = e.target.value.trim().toLowerCase();
                    const next = options.filter((o) => !q || o.label.toLowerCase().includes(q) || o.hint?.toLowerCase().includes(q));
                    setActive(next.findIndex((o) => !o.disabled));
                  }}
                  onKeyDown={onListKey}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  aria-controls={listId}
                  aria-activedescendant={active >= 0 ? optId(active) : undefined}
                  className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
            )}
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={showSearch ? -1 : 0}
              aria-label={label}
              aria-activedescendant={!showSearch && active >= 0 ? optId(active) : undefined}
              onKeyDown={showSearch ? undefined : onListKey}
              className="max-h-64 overflow-y-auto p-1.5 outline-none"
            >
              {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyText}</li>}
              {filtered.map((o, i) => {
                const heading = o.group && o.group !== lastGroup ? o.group : null;
                lastGroup = o.group;
                const isSel = o.value === selected;
                return (
                  <li key={o.value} role="presentation">
                    {heading && (
                      <div role="presentation" className="px-2.5 pt-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {heading}
                      </div>
                    )}
                    <div
                      id={optId(i)}
                      role="option"
                      data-index={i}
                      aria-selected={isSel}
                      aria-disabled={o.disabled || undefined}
                      onPointerMove={() => !o.disabled && active !== i && setActive(i)}
                      onClick={() => {
                        if (o.disabled) return;
                        commit(o);
                        close();
                      }}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm select-none",
                        i === active && !o.disabled && "bg-accent text-accent-foreground",
                        o.disabled && "cursor-not-allowed opacity-45",
                      )}
                    >
                      <Check className={cn("size-4 shrink-0 text-primary", !isSel && "invisible")} aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{highlight(o.label, query.trim())}</span>
                      {o.hint && <span className="font-mono text-xs text-muted-foreground">{o.disabled ? "soon" : o.hint}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center justify-between border-t border-border bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
              <span>
                <kbd className="rounded border border-border bg-background px-1 font-sans">↑</kbd>{" "}
                <kbd className="rounded border border-border bg-background px-1 font-sans">↓</kbd> to move
              </span>
              <span>
                <kbd className="rounded border border-border bg-background px-1 font-sans">Enter</kbd> to pick
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
