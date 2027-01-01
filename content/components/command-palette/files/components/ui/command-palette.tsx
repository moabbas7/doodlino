"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  icon?: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  keywords?: string;
  onRun?: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  commands,
  placeholder = "Type a command or search…",
  hotkey = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: CommandItem[];
  placeholder?: string;
  /** Toggle with ⌘K / Ctrl+K. */
  hotkey?: boolean;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, open, onOpenChange]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => input.current?.focus());
  }, [open]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? commands.filter((c) => `${c.label} ${c.group} ${c.keywords ?? ""}`.toLowerCase().includes(s)) : commands;
  }, [q, commands]);

  const groups = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const c of results) map.set(c.group, [...(map.get(c.group) ?? []), c]);
    return [...map];
  }, [results]);

  function close() {
    onOpenChange(false);
    setQ("");
    setActive(0);
  }

  function run(c: CommandItem | undefined) {
    if (!c) return;
    c.onRun?.();
    close();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % Math.max(1, results.length);
      setActive(next);
      list.current?.querySelector(`[data-i="${next}"]`)?.scrollIntoView({ block: "nearest" });
    }
    if (e.key === "Enter") run(results[active]);
    if (e.key === "Escape") close();
  }

  if (!open || typeof document === "undefined") return null;
  let i = -1;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[14vh]">
      <div className="absolute inset-0 animate-in fade-in bg-black/40 backdrop-blur-sm duration-150" onClick={close} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-lg animate-in fade-in zoom-in-95 overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl duration-200"
      >
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="size-4 text-muted-foreground" />
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            role="combobox"
            aria-expanded="true"
            aria-controls="cp-list"
            aria-activedescendant={results[active] ? `cp-${results[active].id}` : undefined}
            className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">ESC</kbd>
        </div>
        <div ref={list} id="cp-list" role="listbox" className="max-h-80 overflow-y-auto p-2">
          {groups.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No results for “{q}”.</p>}
          {groups.map(([group, cmds]) => (
            <div key={group} role="group" aria-label={group} className="mb-1">
              <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">{group}</p>
              {cmds.map((c) => {
                i++;
                const idx = i;
                return (
                  <div
                    key={c.id}
                    id={`cp-${c.id}`}
                    data-i={idx}
                    role="option"
                    aria-selected={idx === active}
                    onMouseMove={() => setActive(idx)}
                    onClick={() => run(c)}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm",
                      idx === active && "bg-accent text-accent-foreground",
                    )}
                  >
                    {c.icon && <c.icon className="size-4 text-muted-foreground" />}
                    <span className="flex-1">{c.label}</span>
                    {c.shortcut && <kbd className="text-xs text-muted-foreground">{c.shortcut}</kbd>}
                    {idx === active && <CornerDownLeft className="size-3.5 text-muted-foreground" />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default CommandPalette;
