"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ORB_DEFAULTS, type GeneratingOrbProps } from "./types";
import { OrbText } from "./orb-text";

/** Orb built from layered, slowly rotating gradients. */
export function GeneratingOrbCss(props: GeneratingOrbProps) {
  const p = { ...ORB_DEFAULTS, ...props };
  const paused = p.playback === "pause";
  const spin = 12 / Math.max(p.speed, 0.05); // seconds per turn
  const layer = (anim: string): React.CSSProperties => ({
    position: "absolute",
    inset: 0,
    borderRadius: "9999px",
    animation: anim,
    animationPlayState: paused ? "paused" : "running",
  });

  return (
    <div
      className={cn("relative isolate inline-flex items-center justify-center", props.className)}
      style={{ width: p.size, height: p.size }}
    >
      <style>{`
        @keyframes mc-orb-spin { to { transform: rotate(360deg); } }
        @keyframes mc-orb-breathe { 0%,100% { transform: scale(1); } 50% { transform: scale(1.025); } }
      `}</style>
      {/* soft outer glow */}
      <div
        aria-hidden
        style={{
          ...layer(`mc-orb-breathe ${spin / 2}s ease-in-out infinite`),
          inset: "-12%",
          background: `radial-gradient(circle, ${p.haloColor}55 0%, transparent 62%)`,
          filter: "blur(18px)",
        }}
      />
      <div aria-hidden style={{ ...layer("none"), overflow: "hidden", background: "#0b0a12" }}>
        {/* rotating colour light */}
        <div
          style={{
            ...layer(`mc-orb-spin ${spin}s linear infinite`),
            inset: "-25%",
            background: `conic-gradient(from 0deg, ${p.coreColor}, ${p.haloColor}, ${p.coreColorAlt}, ${p.haloColorAlt}, ${p.coreColor})`,
            filter: `blur(${p.size * 0.12}px)`,
            opacity: 0.95,
          }}
        />
        {/* dark core: the light only shows near the rim */}
        <div
          style={{
            ...layer("none"),
            background: `radial-gradient(circle at 45% 42%, #0b0a12 ${30 - p.depth * 6}%, #0b0a12cc ${46 - p.depth * 6}%, transparent ${72 - p.depth * 4}%)`,
          }}
        />
        {/* rim highlight */}
        <div
          style={{
            ...layer(`mc-orb-spin ${spin * 1.6}s linear infinite reverse`),
            background: `radial-gradient(circle at 78% 80%, ${p.highlightColor}${Math.round(Math.min(1, 0.45 * p.depth) * 255)
              .toString(16)
              .padStart(2, "0")} 0%, transparent 32%)`,
            mixBlendMode: "screen",
          }}
        />
        <div
          style={{
            ...layer("none"),
            boxShadow: `inset 0 0 ${p.size * 0.08}px ${p.highlightColor}40, inset 0 0 ${p.size * 0.02}px ${p.highlightColor}60`,
          }}
        />
      </div>
      {p.showText && (
        <OrbText
          text={p.text}
          fontSize={(p.size / 10) * p.textSize}
          tracking={p.tracking}
          color={p.textColor}
          duration={p.duration}
          stagger={p.stagger}
          pop={p.pop}
          restOpacity={p.restOpacity}
          paused={paused}
        />
      )}
    </div>
  );
}
