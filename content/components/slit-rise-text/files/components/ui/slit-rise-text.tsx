"use client";

import { useMemo, useRef, type ElementType } from "react";
import { motion, useInView, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";

export type SlitSplit = "characters" | "words" | "lines";
export type SlitStaggerFrom = "first" | "last" | "center" | "random" | number;

export interface SlitRiseTextProps {
  /** The text to reveal. Use "\n" for line breaks. */
  text?: string;
  /** Element rendered as the wrapper, e.g. "h1", "p". */
  as?: ElementType;
  /** Animate each character, each word or each line. */
  splitBy?: SlitSplit;
  /** Seconds between pieces. */
  staggerDuration?: number;
  /** Where the stagger starts. A number starts from that index. */
  staggerFrom?: SlitStaggerFrom;
  /** Slide pieces down from above instead of up from below. */
  reverse?: boolean;
  /** "inView" waits until the text scrolls into view; "mount" starts right away. */
  trigger?: "inView" | "mount";
  /** Seconds to wait before the first piece moves. */
  delay?: number;
  /** Motion transition for each piece. */
  transition?: Transition;
  /** Called once the last piece has landed. */
  onComplete?: () => void;
  className?: string;
  /** Classes for every animated piece. */
  pieceClassName?: string;
}

interface Piece {
  text: string;
  index: number;
}

interface Word {
  pieces: Piece[];
}

const DEFAULT_TRANSITION: Transition = { type: "spring", stiffness: 190, damping: 22 };

function staggerOrder(i: number, total: number, from: SlitStaggerFrom) {
  if (from === "first") return i;
  if (from === "last") return total - 1 - i;
  if (from === "center") return Math.abs(Math.floor(total / 2) - i);
  if (from === "random") {
    // deterministic shuffle so server and client agree
    const h = Math.sin((i + 1) * 12.9898) * 43758.5453;
    return Math.floor((h - Math.floor(h)) * total);
  }
  return Math.abs(from - i);
}

function split(text: string, by: SlitSplit) {
  let index = 0;
  return text.split("\n").map((line) => {
    if (by === "lines") return [{ pieces: [{ text: line, index: index++ }] }] as Word[];
    return line
      .split(" ")
      .filter(Boolean)
      .map<Word>((word) =>
        by === "words"
          ? { pieces: [{ text: word, index: index++ }] }
          : { pieces: Array.from(word).map((ch) => ({ text: ch, index: index++ })) },
      );
  });
}

/**
 * Text that rises into place through thin slits: every character, word or line sits in its own
 * clipped box and slides in with a springy stagger when the text scrolls into view.
 * Screen readers get the full sentence once; reduced motion shows it right away.
 */
export default function SlitRiseText({
  text = "Every pixel\nearns its place",
  as: Tag = "p",
  splitBy = "characters",
  staggerDuration = 0.025,
  staggerFrom = "first",
  reverse = false,
  trigger = "inView",
  delay = 0,
  transition = DEFAULT_TRANSITION,
  onComplete,
  className,
  pieceClassName,
}: SlitRiseTextProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const active = trigger === "mount" || inView;

  const lines = useMemo(() => split(text, splitBy), [text, splitBy]);
  const total = useMemo(() => lines.reduce((n, l) => n + l.reduce((m, w) => m + w.pieces.length, 0), 0), [lines]);
  const lastIndex = useMemo(() => {
    let best = 0;
    let max = -1;
    for (let i = 0; i < total; i++) {
      const o = staggerOrder(i, total, staggerFrom);
      if (o > max) {
        max = o;
        best = i;
      }
    }
    return best;
  }, [total, staggerFrom]);

  const hidden = { y: reverse ? "-110%" : "110%" };

  return (
    <Tag ref={ref} className={cn("leading-[1.1]", className)}>
      <span className="sr-only">{text.replace(/\n/g, " ")}</span>
      <span aria-hidden className="block">
        {lines.map((words, li) => (
          <span key={li} className={cn("block", splitBy === "lines" && "overflow-hidden")}>
            {words.map((word, wi) => (
              <span key={wi}>
                <span className="inline-flex whitespace-pre">
                  {word.pieces.map((p) => (
                    <span key={p.index} className="inline-flex overflow-hidden pb-[0.12em] -mb-[0.12em]">
                      <motion.span
                        className={cn("inline-block will-change-transform", pieceClassName)}
                        initial={reduce ? false : hidden}
                        animate={reduce || active ? { y: 0 } : hidden}
                        transition={{
                          ...transition,
                          delay: delay + staggerOrder(p.index, total, staggerFrom) * staggerDuration,
                        }}
                        onAnimationComplete={p.index === lastIndex && active ? onComplete : undefined}
                      >
                        {p.text}
                      </motion.span>
                    </span>
                  ))}
                </span>
                {wi < words.length - 1 && " "}
              </span>
            ))}
          </span>
        ))}
      </span>
    </Tag>
  );
}
