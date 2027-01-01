"use client";

import { useCallback, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { cn } from "@/lib/utils";

function Scene() {
  return (
    <svg viewBox="0 0 800 500" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="bas-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fb923c" />
          <stop offset=".55" stopColor="#f472b6" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bas-sky)" />
      <circle cx="560" cy="210" r="70" fill="#fde68a" />
      <path d="M0 330 L140 210 L260 300 L400 170 L560 320 L680 240 L800 310 V500 H0Z" fill="#4c1d95" opacity=".85" />
      <path d="M0 390 L160 300 L320 380 L470 290 L640 390 L800 330 V500 H0Z" fill="#1e1b4b" />
    </svg>
  );
}

export function BeforeAfterSlider({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  initial = 50,
  className,
}: {
  /** Content shown on the left; defaults to a desaturated copy of `after`. */
  before?: React.ReactNode;
  after?: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Starting position, 0–100. */
  initial?: number;
  className?: string;
}) {
  const [pos, setPos] = useState(initial);
  const box = useRef<HTMLDivElement>(null);
  const afterNode = after ?? <Scene />;
  const beforeNode = before ?? <div className="size-full grayscale contrast-75 brightness-90">{afterNode}</div>;

  const moveTo = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <div
      ref={box}
      className={cn("relative aspect-[16/10] w-full max-w-3xl touch-none overflow-hidden rounded-2xl border select-none", className)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) moveTo(e.clientX);
      }}
    >
      <div className="absolute inset-0">{afterNode}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {beforeNode}
      </div>
      <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
        {beforeLabel}
      </span>
      <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
        {afterLabel}
      </span>
      <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,.4)]" style={{ left: `${pos}%` }}>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Comparison position"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
            if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
          }}
          className="absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full bg-white text-zinc-900 shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-white/50"
        >
          <ChevronsLeftRight className="size-5" />
        </div>
      </div>
    </div>
  );
}

export default BeforeAfterSlider;
