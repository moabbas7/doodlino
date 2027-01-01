"use client";

import { useCallback, useEffect, useRef, useState, type ElementType } from "react";
import { cn } from "@/lib/utils";

export interface HoverShuffleTextProps {
  text: string;
  /** Element to render, e.g. "h2", "span" or "a". */
  as?: ElementType;
  href?: string;
  /** Glyphs a letter flickers through before it settles. */
  glyphs?: string;
  /** How many frames each letter shuffles for. */
  frames?: number;
  /** Letters on each side of the pointed one that also flicker. */
  spread?: number;
  className?: string;
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=?";

/**
 * Letters shuffle through random glyphs where the pointer passes, like a wave following
 * the cursor; keyboard focus shuffles the whole line. Static on touch screens and with
 * reduced motion. Screen readers always get the plain text.
 */
export default function HoverShuffleText({ text, as: Tag = "span", href, glyphs = GLYPHS, frames = 9, spread = 1, className }: HoverShuffleTextProps) {
  const [shown, setShown] = useState<string[]>(() => [...text]);
  const left = useRef<number[]>([...text].map(() => 0));
  const raf = useRef<number | null>(null);
  const enabled = useRef(false);

  useEffect(() => {
    const motionOk = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => (enabled.current = motionOk.matches && hover.matches);
    update();
    motionOk.addEventListener("change", update);
    hover.addEventListener("change", update);
    return () => {
      motionOk.removeEventListener("change", update);
      hover.removeEventListener("change", update);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  useEffect(() => {
    left.current = [...text].map(() => 0);
    setShown([...text]);
  }, [text]);

  const tick = useCallback(() => {
    const chars = [...text];
    let busy = false;
    const next = chars.map((c, i) => {
      if (left.current[i] > 0 && c.trim()) {
        left.current[i] -= 1;
        busy = true;
        return left.current[i] === 0 ? c : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      return c;
    });
    setShown(next);
    raf.current = busy ? requestAnimationFrame(tick) : null;
  }, [text, glyphs]);

  const kick = useCallback(
    (from: number, to: number, stagger = 0) => {
      if (!enabled.current) return;
      for (let i = Math.max(0, from); i <= Math.min(text.length - 1, to); i++) {
        left.current[i] = Math.max(left.current[i], frames + (i - from) * stagger);
      }
      if (!raf.current) raf.current = requestAnimationFrame(tick);
    },
    [frames, text.length, tick],
  );

  const props = Tag === "a" ? { href } : {};

  return (
    <Tag
      {...props}
      aria-label={text}
      tabIndex={Tag === "a" ? undefined : 0}
      onFocus={() => kick(0, text.length - 1, 1)}
      className={cn("inline-block cursor-default whitespace-pre font-mono tracking-tight outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", Tag === "a" && "cursor-pointer", className)}
    >
      {shown.map((c, i) => (
        <span key={i} aria-hidden="true" onMouseEnter={() => kick(i - spread, i + spread)} className="inline-block">
          {c}
        </span>
      ))}
    </Tag>
  );
}
