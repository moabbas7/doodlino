"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

export function DotSpotlightBackground({
  children,
  spotlight = 260,
  className,
}: {
  children?: React.ReactNode;
  /** Spotlight radius in pixels. */
  spotlight?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
    el.style.setProperty("--on", "1");
  }
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => ref.current?.style.setProperty("--on", "0")}
      className={cn("relative isolate flex min-h-[420px] w-full items-center justify-center overflow-hidden bg-background", className)}
      style={{ ["--mx" as string]: "50%", ["--my" as string]: "50%", ["--on" as string]: "0" }}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 text-foreground/15 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:22px_22px]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 text-indigo-500 transition-opacity duration-300 [background-image:radial-gradient(currentColor_1.5px,transparent_1.5px)] [background-size:22px_22px] dark:text-indigo-400"
        style={{
          opacity: "var(--on)",
          maskImage: `radial-gradient(${spotlight}px circle at var(--mx) var(--my), black, transparent)`,
          WebkitMaskImage: `radial-gradient(${spotlight}px circle at var(--mx) var(--my), black, transparent)`,
        }}
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--background)_95%)]" />
      {children}
    </div>
  );
}

export default DotSpotlightBackground;
