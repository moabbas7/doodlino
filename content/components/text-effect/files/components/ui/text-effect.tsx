"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { createElement } from "react";
import { cn } from "@/lib/utils";

export type TextEffectPreset = "fade" | "blur" | "slide" | "scale" | "rise";
export type TextEffectSplit = "word" | "char" | "line";
export type TextEffectTag = "p" | "h1" | "h2" | "h3" | "span" | "div";

const TAGS = { p: motion.p, h1: motion.h1, h2: motion.h2, h3: motion.h3, span: motion.span, div: motion.div };

export interface TextEffectProps {
  children: string;
  preset?: TextEffectPreset;
  per?: TextEffectSplit;
  /** Element to render. */
  as?: TextEffectTag;
  /** Seconds between two pieces. */
  stagger?: number;
  /** Seconds before the first piece moves. */
  delay?: number;
  /** Play when scrolled into view instead of on mount. */
  inView?: boolean;
  /** Change this value to play the effect again. */
  trigger?: string | number;
  className?: string;
}

const PRESETS: Record<TextEffectPreset, Variants> = {
  fade: { hidden: { opacity: 0 }, show: { opacity: 1 } },
  blur: { hidden: { opacity: 0, filter: "blur(10px)" }, show: { opacity: 1, filter: "blur(0px)" } },
  slide: { hidden: { opacity: 0, y: "0.6em" }, show: { opacity: 1, y: 0 } },
  scale: { hidden: { opacity: 0, scale: 0.6 }, show: { opacity: 1, scale: 1 } },
  rise: { hidden: { opacity: 0, y: "110%", rotate: 4 }, show: { opacity: 1, y: 0, rotate: 0 } },
};

function split(text: string, per: TextEffectSplit) {
  if (per === "line") return text.split("\n");
  if (per === "word") return text.split(/(\s+)/);
  return Array.from(text);
}

/**
 * Animates any text piece by piece: per word, per character or per line, with five presets.
 * Screen readers get the whole sentence once (aria-label); the moving pieces are hidden from them.
 */
export default function TextEffect({
  children,
  preset = "blur",
  per = "word",
  as = "p",
  stagger,
  delay = 0,
  inView = false,
  trigger,
  className,
}: TextEffectProps) {
  const reduce = useReducedMotion();
  const pieces = split(children, per);
  const gap = stagger ?? (per === "char" ? 0.025 : per === "word" ? 0.06 : 0.12);
  const variants = PRESETS[preset];

  const play = inView
    ? { initial: "hidden", whileInView: "show", viewport: { once: true, amount: 0.5 } }
    : { initial: "hidden", animate: "show" };

  const MotionTag = TAGS[as];

  if (reduce) return createElement(as, { className }, children);

  return (
    <MotionTag
      key={trigger}
      aria-label={children}
      className={cn(per === "line" && "flex flex-col", className)}
      {...play}
      variants={{ show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
    >
      {pieces.map((piece, i) =>
        /^\s+$/.test(piece) ? (
          <span key={i} aria-hidden>
            {piece}
          </span>
        ) : (
          <span key={i} aria-hidden className={cn("inline-block", preset === "rise" && "overflow-hidden align-bottom")}>
            <motion.span
              className="inline-block whitespace-pre will-change-transform"
              variants={variants}
              transition={{ duration: preset === "rise" ? 0.6 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {piece}
            </motion.span>
          </span>
        ),
      )}
    </MotionTag>
  );
}
