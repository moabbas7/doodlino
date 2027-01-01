"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface MenuAction {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  danger?: boolean;
  onSelect?: () => void;
}

/** Right-click (or long-press, or Shift+F10) anywhere inside `children` to open the menu. */
export function ContextMenu({
  actions,
  children,
  className,
}: {
  /** Use `null` for a separator. */
  actions: (MenuAction | null)[];
  children: React.ReactNode;
  className?: string;
}) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const [focus, setFocus] = useState(0);
  const area = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const items = actions.filter((a): a is MenuAction => a !== null);

  useEffect(() => {
    if (!at) return;
    menu.current?.focus();
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e.type === "pointerdown" && menu.current?.contains(e.target as Node)) return;
      setAt(null);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
      window.removeEventListener("resize", close);
    };
  }, [at]);

  function openAt(x: number, y: number) {
    const r = area.current!.getBoundingClientRect();
    setFocus(0);
    setAt({ x: Math.min(x - r.left, r.width - 230), y: Math.min(y - r.top, r.height - 40 * items.length - 20) });
  }

  function run(a: MenuAction) {
    a.onSelect?.();
    setAt(null);
  }

  let n = -1;
  return (
    <div
      ref={area}
      className={cn("relative", className)}
      onContextMenu={(e) => {
        e.preventDefault();
        openAt(e.clientX, e.clientY);
      }}
      onKeyDown={(e) => {
        if (e.key === "F10" && e.shiftKey) {
          const r = area.current!.getBoundingClientRect();
          openAt(r.left + 24, r.top + 24);
        }
      }}
    >
      {children}
      {at && (
        <div
          ref={menu}
          role="menu"
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setFocus((f) => (f + 1) % items.length);
            if (e.key === "ArrowUp") setFocus((f) => (f - 1 + items.length) % items.length);
            if (e.key === "Enter") run(items[focus]);
          }}
          className="absolute z-50 w-56 origin-top-left animate-in fade-in zoom-in-95 rounded-xl border bg-popover p-1 text-popover-foreground shadow-xl outline-none duration-150"
          style={{ left: Math.max(0, at.x), top: Math.max(0, at.y) }}
        >
          {actions.map((a, i) => {
            if (!a) return <div key={i} role="separator" className="my-1 h-px bg-border" />;
            n++;
            const idx = n;
            return (
              <button
                key={i}
                type="button"
                role="menuitem"
                onMouseEnter={() => setFocus(idx)}
                onClick={() => run(a)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm",
                  idx === focus && (a.danger ? "bg-red-500/10" : "bg-accent"),
                  a.danger && "text-red-600 dark:text-red-400",
                )}
              >
                {a.icon && <a.icon className="size-4 opacity-70" />}
                <span className="flex-1">{a.label}</span>
                {a.shortcut && <kbd className="text-xs text-muted-foreground">{a.shortcut}</kbd>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ContextMenu;
