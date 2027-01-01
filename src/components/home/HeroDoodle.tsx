"use client";
import { useEffect, useState } from "react";
import { Doodlino } from "@/components/doodlino/Doodlino";

/** Doodlino in front of the headline: walks in, waves, scribbles once with a big pink crayon, then stands there breathing, blinking and watching the mouse. */
export function HeroDoodle() {
  const [pose, setPose] = useState<"hello" | "idle">("hello");
  useEffect(() => { const t = setTimeout(() => setPose("idle"), 5200); return () => clearTimeout(t); }, []);
  return (
    <span className="hero-doodle" aria-hidden>
      <span className="hero-doodle-bob">
        <span className="hero-doodle-breathe">
          <Doodlino pose={pose} size={120} track />
          {/* The other arm and the crayon it holds, drawn in the same 120 x 120 space. */}
          <svg viewBox="0 0 120 120" fill="none" focusable="false">
            <g className="hero-crayon">
              <path d="M32 63L14 50" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
              <g transform="translate(14 50) rotate(-52)">
                <path d="M-7 -34L0 -49L7 -34z" fill="var(--pink)" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
                <path d="M-7 -34h14v44h-14z" fill="var(--pink)" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
                <path d="M-7 -12h14v10h-14z" fill="var(--rose)" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
              </g>
            </g>
          </svg>
        </span>
      </span>
    </span>
  );
}
