"use client";

import * as React from "react";

/** Letters that brighten and pop one after another, like a wave. */
export function OrbText({
  text,
  fontSize,
  tracking,
  color,
  duration,
  stagger,
  pop,
  restOpacity,
  paused,
}: {
  text: string;
  fontSize: number;
  tracking: number;
  color: string;
  duration: number;
  stagger: number;
  pop: number;
  restOpacity: number;
  paused: boolean;
}) {
  const id = React.useId().replace(/:/g, "");
  const cycle = duration + stagger * text.length;
  const peak = (duration / cycle) * 50; // % of the cycle where a letter is brightest
  return (
    <span
      aria-label={text}
      role="status"
      className={`mc-orb-text-${id} relative z-10 inline-flex select-none`}
      style={{ fontSize, letterSpacing: `${tracking}em`, color, fontWeight: 300 }}
    >
      <style>{`
        @keyframes mc-orb-wave-${id} {
          0%, ${(peak * 2).toFixed(2)}%, 100% { opacity: ${restOpacity}; transform: scale(1); }
          ${peak.toFixed(2)}% { opacity: 1; transform: scale(${pop}); text-shadow: 0 0 12px ${color}; }
        }
      `}</style>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          aria-hidden
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            opacity: restOpacity,
            animation: `mc-orb-wave-${id} ${cycle}ms ease-in-out ${i * stagger}ms infinite`,
            animationPlayState: paused ? "paused" : "running",
          }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}
