"use client";

import { cn } from "@/lib/utils";

export function BeamBorderCard({
  children,
  duration = 4,
  colors = "#6366f1, #22d3ee, #a855f7",
  className,
}: {
  children?: React.ReactNode;
  /** Seconds for one turn of the beam. */
  duration?: number;
  /** Comma-separated colours for the beam. */
  colors?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl p-px", className)}>
      <style>{`
        @keyframes bbc-spin { to { transform: translate(-50%,-50%) rotate(1turn) } }
        @media (prefers-reduced-motion: reduce) { .bbc-beam { animation: none !important } }
      `}</style>
      <div
        aria-hidden
        className="bbc-beam absolute left-1/2 top-1/2 aspect-square w-[200%] -translate-x-1/2 -translate-y-1/2"
        style={{
          background: `conic-gradient(from 0deg, transparent 0 70%, ${colors}, transparent)`,
          animation: `bbc-spin ${duration}s linear infinite`,
        }}
      />
      <div aria-hidden className="absolute inset-0 rounded-2xl bg-border" style={{ zIndex: -1 }} />
      <div className="relative rounded-[15px] bg-card">{children}</div>
    </div>
  );
}

export default BeamBorderCard;
