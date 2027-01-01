"use client";

import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Side = "top" | "bottom" | "left" | "right";

const POS: Record<Side, string> = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
  left: "right-full top-1/2 mr-2 -translate-y-1/2",
  right: "left-full top-1/2 ml-2 -translate-y-1/2",
};
const ARROW: Record<Side, string> = {
  top: "top-full left-1/2 -translate-x-1/2 -translate-y-1/2",
  bottom: "bottom-full left-1/2 -translate-x-1/2 translate-y-1/2",
  left: "left-full top-1/2 -translate-x-1/2 -translate-y-1/2",
  right: "right-full top-1/2 translate-x-1/2 -translate-y-1/2",
};

export function SmartTooltip({
  content,
  side = "top",
  shortcut,
  delay = 150,
  children,
  className,
}: {
  content: React.ReactNode;
  side?: Side;
  /** Optional keyboard hint shown next to the text, e.g. "⌘K". */
  shortcut?: string;
  /** Milliseconds before showing. */
  delay?: number;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | null>(null);
  const id = useId();

  function show() {
    timer.current = window.setTimeout(() => setOpen(true), delay);
  }
  function hide() {
    if (timer.current) window.clearTimeout(timer.current);
    setOpen(false);
  }

  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={() => setOpen(true)}
      onBlur={hide}
      onKeyDown={(e) => e.key === "Escape" && hide()}
      aria-describedby={open ? id : undefined}
    >
      {children}
      <span
        id={id}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-50 flex items-center gap-2 rounded-lg bg-foreground px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-background shadow-lg transition-all duration-150 motion-reduce:transition-none",
          POS[side],
          open ? "visible scale-100 opacity-100" : "invisible scale-90 opacity-0",
        )}
      >
        {content}
        {shortcut && <kbd className="rounded bg-background/20 px-1.5 py-0.5 font-sans text-[10px]">{shortcut}</kbd>}
        <span aria-hidden className={cn("absolute size-2 rotate-45 bg-foreground", ARROW[side])} />
      </span>
    </span>
  );
}

export default SmartTooltip;
