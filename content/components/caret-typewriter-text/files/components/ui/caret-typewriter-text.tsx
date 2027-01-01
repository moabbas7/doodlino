"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ElementType } from "react";
import { cn } from "@/lib/utils";

export interface CaretTypewriterTextProps {
  /** One phrase, or several that are typed and erased in turn. */
  text?: string | string[];
  /** Milliseconds per typed letter. */
  speed?: number;
  /** Milliseconds per erased letter. */
  deleteSpeed?: number;
  /** Pause after a phrase is fully typed. */
  pause?: number;
  /** Delay before typing starts once in view. */
  delay?: number;
  /** Keep cycling through phrases. With one phrase and loop off, it types once and stops. */
  loop?: boolean;
  /** Show the blinking caret. */
  cursor?: boolean;
  /** Element to render, e.g. "h1", "p" or "span". */
  as?: ElementType;
  className?: string;
  cursorClassName?: string;
  /** Called each time a phrase finishes typing. */
  onPhraseComplete?: (index: number) => void;
}

/**
 * Types text out one letter at a time when it scrolls into view, with a blinking caret.
 * Cycles through several phrases if given. Screen readers get the full phrase; reduced motion shows it at once.
 */
export default function CaretTypewriterText({
  text = ["Design systems that scale.", "Interfaces people remember.", "Products that ship on Friday."],
  speed = 55,
  deleteSpeed = 30,
  pause = 1600,
  delay = 200,
  loop = true,
  cursor = true,
  as: Tag = "span",
  className,
  cursorClassName,
  onPhraseComplete,
}: CaretTypewriterTextProps) {
  const phrases = Array.isArray(text) ? text : [text];
  const key = phrases.join("\u0000");
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const [state, setState] = useState({ index: 0, count: 0 });
  const doneRef = useRef(onPhraseComplete);

  useEffect(() => {
    doneRef.current = onPhraseComplete;
  }, [onPhraseComplete]);

  useEffect(() => {
    if (!inView || reduce) return;
    const list = key.split("\u0000");
    let index = 0;
    let count = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const phrase = list[index] ?? "";
      if (!deleting) {
        count += 1;
        setState({ index, count });
        if (count >= phrase.length) {
          doneRef.current?.(index);
          const canCycle = list.length > 1 || loop;
          if (!canCycle || (!loop && index === list.length - 1)) return;
          deleting = true;
          timer = setTimeout(tick, pause);
          return;
        }
        timer = setTimeout(tick, speed + ((count * 37) % 5) * 8);
      } else {
        count -= 1;
        setState({ index, count });
        if (count <= 0) {
          deleting = false;
          index = (index + 1) % list.length;
          timer = setTimeout(tick, speed * 4);
          return;
        }
        timer = setTimeout(tick, deleteSpeed);
      }
    };

    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [inView, reduce, key, speed, deleteSpeed, pause, delay, loop]);

  const phrase = reduce ? phrases[0] ?? "" : phrases[state.index] ?? "";
  const shown = reduce ? phrase : phrase.slice(0, state.count);

  return (
    <Tag ref={ref} className={cn("inline", className)}>
      <span className="sr-only">{phrase}</span>
      <span aria-hidden className="whitespace-pre-wrap">
        {Array.from(shown).map((ch, i) => (
          <motion.span
            key={`${state.index}-${i}`}
            initial={reduce ? false : { opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.12 }}
          >
            {ch}
          </motion.span>
        ))}
        {cursor && (
          <motion.span
            className={cn(
              "ml-0.5 inline-block h-[1em] w-[0.08em] min-w-[2px] translate-y-[0.12em] rounded-full bg-primary align-baseline",
              cursorClassName,
            )}
            animate={reduce ? undefined : { opacity: [1, 1, 0, 0] }}
            transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: "linear" }}
          />
        )}
      </span>
    </Tag>
  );
}
