"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/** A card that tilts toward the pointer with a moving glare. Wrap any content. */
export function TiltCard({
  children,
  maxTilt = 12,
  glare = true,
  className,
}: {
  children: React.ReactNode;
  /** Maximum tilt in degrees. */
  maxTilt?: number;
  glare?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * maxTilt * 2}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * maxTilt * 2}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
    el.style.setProperty("--go", "1");
  }

  function reset() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--go", "0");
  }

  return (
    <div className="[perspective:900px]">
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={reset}
        className={cn(
          "relative overflow-hidden rounded-3xl border bg-card shadow-xl transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d]",
          className,
        )}
        style={{ transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))" }}
      >
        {children}
        {glare && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: "var(--go, 0)",
              background: "radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,.35), transparent 55%)",
              mixBlendMode: "overlay",
            }}
          />
        )}
      </div>
    </div>
  );
}

export default TiltCard;
