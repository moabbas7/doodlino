"use client";

import { useEffect, useId, useRef, useState, type ComponentType, type KeyboardEvent, type ReactNode, type SVGProps } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownItem {
  id: string;
  label: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  /** Draw a divider above this item. */
  separated?: boolean;
}

export interface SpringDropdownMenuProps {
  label: ReactNode;
  items: DropdownItem[];
  onSelect?: (id: string) => void;
  align?: "start" | "end";
  className?: string;
}

/** A menu button whose list springs open, with arrow keys, Home/End, type-to-jump, Escape and click-outside. */
export default function SpringDropdownMenu({ label, items, onSelect, align = "start", className }: SpringDropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const reduce = useReducedMotion();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const typed = useRef({ text: "", at: 0 });
  const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  useEffect(() => {
    if (open && active >= 0) refs.current[active]?.focus();
  }, [open, active]);

  const show = (at: "first" | "last") => {
    setOpen(true);
    setActive(at === "first" ? (enabled[0] ?? -1) : (enabled[enabled.length - 1] ?? -1));
  };
  const close = (focus = true) => {
    setOpen(false);
    setActive(-1);
    if (focus) button.current?.focus();
  };
  const move = (dir: 1 | -1) => {
    const pos = enabled.indexOf(active);
    setActive(enabled[(pos + dir + enabled.length) % enabled.length] ?? -1);
  };

  const onMenuKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Home") { e.preventDefault(); setActive(enabled[0] ?? -1); }
    else if (e.key === "End") { e.preventDefault(); setActive(enabled[enabled.length - 1] ?? -1); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") close(false);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const hit = enabled.find((i) => items[i]?.label.toLowerCase().startsWith(typed.current.text));
      if (hit !== undefined) setActive(hit);
    }
  };

  return (
    <div ref={root} className={cn("relative inline-block", className)}>
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={() => (open ? close() : show("first"))}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); show("first"); }
          if (e.key === "ArrowUp") { e.preventDefault(); show("last"); }
        }}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm font-medium shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {label}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: reduce ? 0 : 0.25 }}><ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={`${id}-menu`}
            role="menu"
            aria-label={typeof label === "string" ? label : "Menu"}
            onKeyDown={onMenuKey}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.12 } }}
            transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 520, damping: 32 }}
            className={cn("absolute z-50 mt-2 min-w-56 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl", align === "end" ? "right-0 origin-top-right" : "left-0 origin-top-left")}
          >
            {items.map((it, i) => {
              const Icon = it.icon;
              return (
                <div key={it.id}>
                  {it.separated && <div role="separator" className="-mx-1.5 my-1.5 h-px bg-border" />}
                  <motion.button
                    ref={(el) => { refs.current[i] = el; }}
                    type="button"
                    role="menuitem"
                    tabIndex={active === i ? 0 : -1}
                    aria-disabled={it.disabled || undefined}
                    onMouseEnter={() => !it.disabled && setActive(i)}
                    onClick={() => {
                      if (it.disabled) return;
                      onSelect?.(it.id);
                      close();
                    }}
                    initial={reduce ? false : { opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: reduce ? 0 : 0.02 * i, duration: 0.18 }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm outline-none",
                      it.disabled ? "cursor-not-allowed opacity-45" : active === i ? (it.danger ? "bg-destructive/10 text-destructive" : "bg-muted") : it.danger ? "text-destructive" : "",
                    )}
                  >
                    {Icon && <Icon className="size-4 flex-none opacity-80" aria-hidden="true" />}
                    <span className="flex-1">{it.label}</span>
                    {it.shortcut && <kbd className="font-sans text-xs text-muted-foreground">{it.shortcut}</kbd>}
                  </motion.button>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
