"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export function SlidingTabs({
  tabs,
  defaultValue,
  onValueChange,
  className,
}: {
  tabs: TabItem[];
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}) {
  const [active, setActive] = useState(defaultValue ?? tabs[0]?.id);
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0 });

  useLayoutEffect(() => {
    const el = listRef.current?.querySelector<HTMLButtonElement>(`[data-id="${active}"]`);
    if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [active]);

  function select(id: string) {
    setActive(id);
    onValueChange?.(id);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const i = tabs.findIndex((t) => t.id === active);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    select(tabs[next].id);
    listRef.current?.querySelector<HTMLButtonElement>(`[data-id="${tabs[next].id}"]`)?.focus();
  }

  const current = tabs.find((t) => t.id === active);

  return (
    <div className={cn("w-full max-w-xl", className)}>
      <div ref={listRef} role="tablist" onKeyDown={onKeyDown} className="relative inline-flex rounded-full bg-muted p-1">
        <span
          aria-hidden
          className="absolute top-1 bottom-1 rounded-full bg-background shadow-sm transition-all duration-300 ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none"
          style={{ left: pill.left, width: pill.width }}
        />
        {tabs.map((t) => (
          <button
            key={t.id}
            data-id={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={t.id === active}
            aria-controls={`panel-${t.id}`}
            tabIndex={t.id === active ? 0 : -1}
            onClick={() => select(t.id)}
            className={cn(
              "relative z-10 h-8 rounded-full px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              t.id === active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {current && (
        <div
          key={current.id}
          role="tabpanel"
          id={`panel-${current.id}`}
          aria-labelledby={`tab-${current.id}`}
          className="mt-4 animate-in fade-in slide-in-from-bottom-1 duration-300"
        >
          {current.content}
        </div>
      )}
    </div>
  );
}

export default SlidingTabs;
