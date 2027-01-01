"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface HueSortPuzzleProps {
  cols?: number;
  rows?: number;
  /** Hex colours of the four corners: top left, top right, bottom left, bottom right. */
  corners?: [string, string, string, string];
  /** The same number always gives the same first puzzle. */
  seed?: number;
  onSolved?: (moves: number) => void;
  className?: string;
}

const SETS: [string, string, string, string][] = [
  ["#f7d154", "#ef476f", "#1fa6a2", "#2b2d6e"],
  ["#ffe5c2", "#ff7a59", "#7fb2f0", "#4a1d6a"],
  ["#d8f3f0", "#3d8bd9", "#f6a6c1", "#a3123f"],
];

const toLab = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
/** Mixed in Oklab, so that every step between two tiles looks the same size. */
function paint(corners: string[], cols: number, rows: number) {
  const c = corners.map(toLab);
  return Array.from({ length: cols * rows }, (_, i) => {
    const u = (i % cols) / (cols - 1), v = Math.floor(i / cols) / (rows - 1);
    const [l, a, b] = [0, 1, 2].map((k) => (c[0][k] * (1 - u) + c[1][k] * u) * (1 - v) + (c[2][k] * (1 - u) + c[3][k] * u) * v);
    return `oklab(${l.toFixed(4)} ${a.toFixed(4)} ${b.toFixed(4)})`;
  });
}
function shuffle(count: number, fixed: (i: number) => boolean, seed: number) {
  const loose = Array.from({ length: count }, (_, i) => i).filter((i) => !fixed(i));
  const bag = [...loose];
  let s = seed * 7919 + 17;
  for (let i = bag.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647;
    const j = s % (i + 1);
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  const out = Array.from({ length: count }, (_, i) => i);
  loose.forEach((place, i) => (out[place] = bag[i]));
  return out;
}

/**
 * A quiet puzzle: put the colours back in order. The four corners are pinned; swap two tiles by
 * pressing one after the other or by dragging. Arrow keys walk the board, space picks a tile up.
 */
export default function HueSortPuzzle({ cols = 6, rows = 5, corners = SETS[0], seed = 4, onSolved, className }: HueSortPuzzleProps) {
  const reduce = useReducedMotion();
  const board = useRef<HTMLDivElement>(null);
  const n = cols * rows;
  const pinned = (i: number) => i === 0 || i === cols - 1 || i === n - cols || i === n - 1;
  const [round, setRound] = useState(0);
  const [order, setOrder] = useState(() => shuffle(n, pinned, seed));
  const [picked, setPicked] = useState<number | null>(null);
  const [at, setAt] = useState(1);
  const [moves, setMoves] = useState(0);
  const colors = paint(round ? SETS[round % SETS.length] : corners, cols, rows);
  const right = order.filter((tile, place) => tile === place).length;
  const solved = right === n;

  // The focus belongs to a place on the board and does not travel with a tile that is swapped away.
  useEffect(() => {
    if (board.current?.contains(document.activeElement)) board.current.querySelector<HTMLElement>(`[data-place="${at}"]`)?.focus();
  }, [order, at]);

  const swap = (a: number, b: number) => {
    setPicked(null);
    if (a === b || pinned(a) || pinned(b) || solved) return;
    const next = [...order];
    [next[a], next[b]] = [next[b], next[a]];
    setOrder(next);
    setAt(b);
    setMoves(moves + 1);
    if (next.every((t, i) => t === i)) onSolved?.(moves + 1);
  };
  const press = (place: number) => {
    setAt(place);
    if (pinned(place) || solved) return setPicked(null);
    if (picked === null) setPicked(place);
    else swap(picked, place);
  };
  const again = () => {
    setRound(round + 1);
    setOrder(shuffle(n, pinned, seed + round + 1));
    setMoves(0);
    setPicked(null);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") return setPicked(null);
    // Enter already counts as a tap.
    if (e.key === " ") {
      e.preventDefault();
      return press(at);
    }
    const to = { ArrowLeft: at % cols ? at - 1 : at, ArrowRight: (at + 1) % cols ? at + 1 : at, ArrowUp: at - cols, ArrowDown: at + cols }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (to < 0 || to >= n) return;
    setAt(to);
    board.current?.querySelector<HTMLElement>(`[data-place="${to}"]`)?.focus();
  };
  /** The place under a point of the window. */
  const placeAt = (x: number, y: number) => {
    const q = board.current!.getBoundingClientRect();
    const c = Math.floor(((x - q.left) / q.width) * cols), r = Math.floor(((y - q.top) / q.height) * rows);
    return c < 0 || r < 0 || c >= cols || r >= rows ? null : r * cols + c;
  };

  return (
    <div className={cn("w-full max-w-xl", className)}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <p role="status" className="text-lg font-medium">
          {solved ? `In order after ${moves} ${moves === 1 ? "swap" : "swaps"}.` : `${n - right} tiles out of place`}
        </p>
        <button type="button" onClick={again} className="h-10 shrink-0 rounded-full border bg-background px-5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          New colours
        </button>
      </div>
      <div ref={board} role="group" aria-label={`Colour puzzle, ${cols} by ${rows}`} onKeyDown={onKey} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, aspectRatio: `${cols} / ${rows * 1.05}` }} className="grid touch-none select-none">
        {order.map((tile, place) => (
          <motion.button
            key={`${round}-${tile}`}
            type="button"
            data-place={place}
            layout={!reduce}
            drag={!pinned(place) && !solved && !reduce}
            dragSnapToOrigin
            dragMomentum={false}
            onDragStart={() => setPicked(null)}
            onDragEnd={(e) => {
              const p = e as unknown as PointerEvent;
              const to = placeAt(p.clientX, p.clientY);
              if (to !== null) swap(place, to);
            }}
            onTap={() => press(place)}
            whileDrag={{ scale: 1.12, zIndex: 20, borderRadius: 10, boxShadow: "0 12px 26px rgb(0 0 0 / 0.35)" }}
            animate={solved && !reduce ? { scale: [1, 0.86, 1], transition: { duration: 0.45, delay: ((place % cols) + Math.floor(place / cols)) * 0.05 } } : { scale: picked === place ? 0.8 : 1, borderRadius: picked === place ? 12 : 0 }}
            transition={{ type: "spring", stiffness: 480, damping: 34 }}
            tabIndex={place === at ? 0 : -1}
            onFocus={() => setAt(place)}
            aria-pressed={picked === place}
            aria-label={`Row ${Math.floor(place / cols) + 1}, column ${(place % cols) + 1}${pinned(place) ? ", pinned" : tile === place ? ", in place" : ""}`}
            style={{ backgroundColor: colors[tile] }}
            className={cn("relative grid place-items-center focus-visible:z-10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:[box-shadow:inset_0_0_0_3px_black,0_0_0_3px_white]", pinned(place) ? "cursor-default" : "cursor-pointer")}
          >
            {pinned(place) && <span aria-hidden="true" className="size-1.5 rounded-full bg-black/45" />}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
