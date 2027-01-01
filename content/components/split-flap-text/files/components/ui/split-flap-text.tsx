"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-.";

export interface SplitFlapTextProps {
  /** Words the board cycles through, uppercase works best. */
  words?: string[];
  /** Milliseconds a word stays on the board once settled. */
  hold?: number;
  /** Milliseconds between flips of one tile. */
  flipSpeed?: number;
  /** Number of tiles; words are padded to this length. */
  length?: number;
  className?: string;
}

function Tile({ char, flipping }: { char: string; flipping: boolean }) {
  return (
    <span className="relative inline-grid h-[1.45em] w-[1.05em] place-items-center overflow-hidden rounded-[0.14em] bg-[#161618] font-mono font-bold text-[#f4f1ea] shadow-[inset_0_-0.06em_0_rgba(0,0,0,0.6),0_0.08em_0.18em_rgba(0,0,0,0.35)]">
      <span className={cn("leading-none", flipping && "animate-[sft-flip_90ms_ease-in]")}>{char === " " ? " " : char}</span>
      {/* the hinge line across the middle */}
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px -translate-y-px bg-black/70" />
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1/2 bg-white/[0.04]" />
    </span>
  );
}

/**
 * An airport-style split-flap board: every tile clicks through the alphabet
 * until it lands on the next word's letter, left tiles settling first.
 */
export function SplitFlapText({
  words = ["DEPARTING", "ON TIME", "BOARDING", "GATE 21", "LANDED"],
  hold = 1800,
  flipSpeed = 45,
  length,
  className,
}: SplitFlapTextProps) {
  const size = length ?? Math.max(...words.map((w) => w.length));
  const pad = (w: string) => w.toUpperCase().padEnd(size, " ").slice(0, size);
  const [chars, setChars] = useState(() => pad(words[0]).split(""));
  const [busy, setBusy] = useState<boolean[]>(() => Array(size).fill(false));
  const wordIdx = useRef(0);
  const live = useRef(chars);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timers: number[] = [];
    let cycle = 0;

    const flipTo = (target: string) => {
      const goal = pad(target).split("");
      if (reduce) {
        live.current = goal;
        setChars(goal);
        return;
      }
      goal.forEach((g, i) => {
        // each tile waits a little longer than the one before it
        const start = window.setTimeout(() => {
          const step = () => {
            const cur = live.current[i];
            if (cur === g) {
              setBusy((b) => b.map((v, j) => (j === i ? false : v)));
              return;
            }
            const next = CHARSET[(Math.max(0, CHARSET.indexOf(cur)) + 1) % CHARSET.length];
            live.current = live.current.map((c, j) => (j === i ? (CHARSET.includes(g) ? next : g) : c));
            setChars(live.current);
            setBusy((b) => b.map((v, j) => (j === i ? true : v)));
            timers.push(window.setTimeout(step, flipSpeed));
          };
          step();
        }, i * 60);
        timers.push(start);
      });
    };

    const loop = () => {
      wordIdx.current = (wordIdx.current + 1) % words.length;
      flipTo(words[wordIdx.current]);
      cycle = window.setTimeout(loop, hold + size * 60 + CHARSET.length * flipSpeed * 0.6);
    };
    cycle = window.setTimeout(loop, hold);
    return () => {
      window.clearTimeout(cycle);
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words.join("|"), hold, flipSpeed, size]);

  return (
    <div className={cn("inline-flex gap-[0.12em] rounded-[0.3em] bg-[#0b0b0c] p-[0.25em] text-3xl sm:text-5xl", className)}>
      <style>{`@keyframes sft-flip{0%{transform:scaleY(1)}50%{transform:scaleY(.1)}100%{transform:scaleY(1)}}`}</style>
      <span className="sr-only" aria-live="polite">
        {chars.join("").trim()}
      </span>
      <span aria-hidden="true" className="contents">
        {chars.map((c, i) => (
          <Tile key={i} char={c} flipping={busy[i]} />
        ))}
      </span>
    </div>
  );
}

export default SplitFlapText;
