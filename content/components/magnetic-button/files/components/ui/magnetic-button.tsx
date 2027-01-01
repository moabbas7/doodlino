"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/** A button that leans toward the cursor and snaps back with a spring when it leaves. */
export function MagneticButton({
  children,
  strength = 0.35,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** How far it follows the cursor, 0–1. */
  strength?: number;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  function onMove(e: React.PointerEvent<HTMLButtonElement>) {
    const el = ref.current;
    if (!el || e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    el.style.transition = "transform .15s ease-out";
    el.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
    if (inner.current) inner.current.style.transform = `translate(${dx * strength * 0.4}px, ${dy * strength * 0.4}px)`;
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.transition = "transform .6s cubic-bezier(.2,1.6,.4,1)";
    el.style.transform = "translate(0,0)";
    if (inner.current) inner.current.style.transform = "translate(0,0)";
  }

  return (
    <button
      ref={ref}
      type="button"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn(
        "relative inline-flex h-14 items-center justify-center rounded-full bg-foreground px-8 text-base font-medium text-background shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-ring/30 active:scale-95",
        className,
      )}
      {...props}
    >
      <span ref={inner} className="inline-flex items-center gap-2 transition-transform duration-150 ease-out">
        {children}
      </span>
    </button>
  );
}

export default MagneticButton;
