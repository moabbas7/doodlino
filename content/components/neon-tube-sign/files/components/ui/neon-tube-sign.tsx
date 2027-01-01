"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface NeonLine {
  text: string;
  /** Any hex colour. */
  color?: string;
  /** Height of the letters compared with the other lines. */
  scale?: number;
}
export interface NeonTubeSignProps {
  lines: NeonLine[];
  defaultOn?: boolean;
  /** Letters that never got repaired, as "line-letter": "0-3" is the fourth letter of the first line. */
  tired?: string[];
  onToggle?: (on: boolean) => void;
  className?: string;
}

/** An alphabet bent from one tube: every letter is a line, not an outline. Height 14, own width. */
const TUBES: Record<string, [number, string]> = {
  A: [10, "M0 14V5a5 5 0 0 1 10 0V14M0 9H10"], B: [10, "M0 0V14H6a3.8 3.8 0 0 0 0-7.6H0M0 0H5.2a3.2 3.2 0 0 1 0 6.4"], C: [10, "M10 3.6A5 5 0 0 0 0 5V9a5 5 0 0 0 10 1.4"], D: [10, "M0 0V14H4a6 6 0 0 0 6-6V6A6 6 0 0 0 4 0Z"],
  E: [9, "M9 0H0V14H9M0 7H7"], F: [9, "M9 0H0V14M0 7H7"], G: [10, "M10 3.6A5 5 0 0 0 0 5V9a5 5 0 0 0 10 0V7.6H6"], H: [10, "M0 0V14M10 0V14M0 7H10"], I: [0, "M0 0V14"], J: [8, "M8 0V10a4 4 0 0 1-8 0"],
  K: [9, "M0 0V14M9 0 0 8.4M3.2 5.6 9 14"], L: [8, "M0 0V14H8"], M: [12, "M0 14V0L6 9 12 0V14"], N: [10, "M0 14V0L10 14V0"], O: [10, "M5 0A5 5 0 0 0 0 5V9a5 5 0 0 0 10 0V5A5 5 0 0 0 5 0Z"], P: [9.5, "M0 14V0H5.5a4 4 0 0 1 0 8H0"],
  Q: [10, "M5 0A5 5 0 0 0 0 5V9a5 5 0 0 0 10 0V5A5 5 0 0 0 5 0ZM6.5 10 10.5 14.5"], R: [9.5, "M0 14V0H5.5a4 4 0 0 1 0 8H0M4.8 8 9.5 14"], S: [9.4, "M9 3C8.4 1.1 6.9 0 4.8 0 2.2 0 .4 1.5 .4 3.6 .4 8 9.4 5.9 9.4 10.4 9.4 12.6 7.5 14 4.9 14 2.4 14 .7 12.8 0 10.8"],
  T: [10, "M0 0H10M5 0V14"], U: [10, "M0 0V9a5 5 0 0 0 10 0V0"], V: [10, "M0 0 5 14 10 0"], W: [14, "M0 0 3.6 14 7 4 10.4 14 14 0"], X: [10, "M0 0 10 14M10 0 0 14"], Y: [10, "M0 0 5 7 10 0M5 7V14"], Z: [10, "M0 0H10L0 14H10"],
  0: [9, "M4.5 0A4.5 4.5 0 0 0 0 4.5V9.5a4.5 4.5 0 0 0 9 0V4.5A4.5 4.5 0 0 0 4.5 0Z"], 1: [3, "M0 2.6 3 0V14"], 2: [9, "M0 4A4.5 4.5 0 0 1 9 4.2C9 7.6 0 10 0 14H9.2"], 3: [9, "M.4 2.4A4 3.4 0 1 1 4 6.6 4.2 3.7 0 1 1 0 11.6"], 4: [10, "M7.4 14V0L0 10H10"], 5: [9, "M8.6 0H1.2L.7 6.2A4.5 4.2 0 1 1 .2 11.8"],
  6: [9, "M8 .6C3.6 1 0 5 0 9.5a4.5 4.5 0 1 0 4.5-4.5C2.6 5 .8 6.4 .2 8.2"], 7: [9, "M0 0H9L3.4 14"], 8: [9, "M4.5 0a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 1 0 0-6.6ZM4.5 6.6a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 1 0 0-7.4Z"], 9: [9, "M1 13.4C5.4 13 9 9 9 4.5A4.5 4.5 0 1 0 4.5 9C6.4 9 8.2 7.6 8.8 5.8"],
  "-": [5, "M0 7H5"], ".": [0, "M0 14V13.9"], "!": [0, "M0 0V9.6M0 14V13.9"], "'": [0, "M0 0V3"], "&": [10, "M10 14 2.4 4.6A2.7 2.7 0 1 1 7 3.4C7 6 0 6.8 0 10.4 0 12.6 1.8 14 4.2 14 7.6 14 9.6 11 9.8 8.2"],
};
const GAP = 4.6, SPACE = 7;

function lay(text: string) {
  let x = 0;
  const letters = [...text.toUpperCase()].map((c) => {
    const tube = TUBES[c];
    const at = x;
    x += tube ? tube[0] + GAP : SPACE;
    return { d: tube?.[1], x: at };
  });
  return { letters, width: x - GAP };
}

/**
 * A neon sign with real tubes: letters bent from one line, warming up one by one with a flicker,
 * grey glass when it is off. Press the sign to switch it. A tired letter may buzz now and then.
 */
export default function NeonTubeSign({ lines, defaultOn = true, tired = [], onToggle, className }: NeonTubeSignProps) {
  const glow = `neon-${useId().replace(/[^\w-]/g, "")}`;
  const reduce = useReducedMotion();
  const [on, setOn] = useState(defaultOn);
  const laid = lines.map((l) => ({ ...lay(l.text), scale: l.scale ?? 1, color: l.color ?? "#ff3d5a" }));
  const width = Math.max(...laid.map((l) => l.width * l.scale));
  const tops = laid.map((_, i) => laid.slice(0, i).reduce((h, l) => h + l.scale * 14 + 8, 0));
  const height = tops[laid.length - 1] + laid[laid.length - 1].scale * 14;
  const PAD = 12;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Neon sign: ${lines.map((l) => l.text).join(", ")}`}
      onClick={() => {
        setOn(!on);
        onToggle?.(!on);
      }}
      className={cn("block w-full cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70", className)}
    >
      <svg viewBox={`${-PAD} ${-PAD} ${width + PAD * 2} ${height + PAD * 2}`} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round" className="block w-full overflow-visible">
        <defs>
          <filter id={glow} filterUnits="userSpaceOnUse" x="-14" y="-14" width="44" height="44">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
        </defs>
        {laid.map((line, i) => (
          <g key={i} transform={`translate(${(width - line.width * line.scale) / 2} ${tops[i]}) scale(${line.scale})`}>
            {line.letters.map(
              ({ d, x }, k) =>
                d && (
                  <g key={k} transform={`translate(${x} 0)`}>
                    <path d={d} stroke="#000" strokeOpacity="0.35" strokeWidth="1.5" transform="translate(0.7 1)" />
                    <path d={d} stroke="#8d8f98" strokeOpacity="0.5" strokeWidth="1.3" />
                    <motion.g
                      initial={{ opacity: 0 }}
                      animate={{ opacity: !on ? 0 : reduce ? 1 : [0, 1, 0.15, 0.9, 0.3, 1] }}
                      transition={!on || reduce ? { duration: 0.08 } : { duration: 0.55, delay: 0.12 + ((k * 7 + i * 3) % 9) * 0.075, times: [0, 0.1, 0.22, 0.45, 0.6, 1] }}
                    >
                      <motion.g animate={on && !reduce && tired.includes(`${i}-${k}`) ? { opacity: [1, 1, 0.12, 0.8, 0.1, 1, 1, 0.3, 1] } : { opacity: 1 }} transition={on && !reduce && tired.includes(`${i}-${k}`) ? { duration: 3.4, repeat: Infinity, times: [0, 0.5, 0.52, 0.55, 0.6, 0.63, 0.86, 0.88, 0.9], delay: 1.6 } : { duration: 0.1 }}>
                        <path d={d} stroke={line.color} strokeOpacity="0.75" strokeWidth="4.2" filter={`url(#${glow})`} />
                        <path d={d} stroke={line.color} strokeWidth="1.9" />
                        <path d={d} stroke="#fff" strokeOpacity="0.88" strokeWidth="0.75" />
                      </motion.g>
                    </motion.g>
                  </g>
                ),
            )}
          </g>
        ))}
      </svg>
    </button>
  );
}
