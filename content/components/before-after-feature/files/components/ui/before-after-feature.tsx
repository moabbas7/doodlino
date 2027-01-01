"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronsLeftRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ComparisonImage {
  src: string;
  alt: string;
  label?: string;
}

export interface BeforeAfterFeatureProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  points?: string[];
  before?: ComparisonImage;
  after?: ComparisonImage;
  /** Width / height of the image frame, e.g. 4 / 3. */
  aspectRatio?: number;
  /** Starting position of the divider, 0 to 100. */
  initial?: number;
  /** "drag" moves the divider only while dragging; "hover" follows the pointer. */
  mode?: "drag" | "hover";
  /** Put the image on the left on wide screens. */
  reverse?: boolean;
  className?: string;
}

const DEFAULT_BEFORE: ComparisonImage = {
  src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1400&q=80&auto=format&fit=crop&sat=-100",
  alt: "Lake and mountains in flat, unedited grey tones",
  label: "Original",
};

const DEFAULT_AFTER: ComparisonImage = {
  src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1400&q=80&auto=format&fit=crop",
  alt: "The same lake and mountains after colour grading, with rich blues and warm light",
  label: "Graded",
};

const DEFAULT_POINTS = [
  "Restores colour from flat RAW and log footage",
  "Keeps skin tones natural across every frame",
  "Exports a reusable LUT in one click",
];

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/** A feature section with copy on one side and a draggable before/after image comparison on the other. */
export default function BeforeAfterFeature({
  eyebrow = "Auto grade",
  title = "One click from flat to finished",
  description = "Drop in a shot and let the grading model balance exposure, recover highlights and bring the colour back. Drag the divider to see the difference.",
  points = DEFAULT_POINTS,
  before = DEFAULT_BEFORE,
  after = DEFAULT_AFTER,
  aspectRatio = 4 / 3,
  initial = 50,
  mode = "drag",
  reverse = false,
  className,
}: BeforeAfterFeatureProps) {
  const [pos, setPos] = useState(clamp(initial));
  const [dragging, setDragging] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const fromClientX = useCallback((x: number) => {
    const el = frameRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(clamp(((x - r.left) / r.width) * 100));
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => fromClientX(e.clientX);
    const up = () => setDragging(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [dragging, fromClientX]);

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const map: Record<string, number> = {
      ArrowLeft: pos - step,
      ArrowDown: pos - step,
      ArrowRight: pos + step,
      ArrowUp: pos + step,
      Home: 0,
      End: 100,
      PageDown: pos - 10,
      PageUp: pos + 10,
    };
    if (e.key in map) {
      e.preventDefault();
      setPos(clamp(map[e.key]));
    }
  };

  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24", className)}>
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className={cn(reverse && "lg:order-2")}
        >
          <p className="text-sm font-medium text-primary">{eyebrow}</p>
          <h2 className="mt-3 text-[clamp(1.8rem,3.6vw,2.6rem)] leading-tight font-semibold tracking-tight text-balance">{title}</h2>
          <p className="mt-4 max-w-md text-pretty text-muted-foreground">{description}</p>
          {points.length > 0 && (
            <ul className="mt-7 space-y-3">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-sm sm:text-[15px]">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <Check className="size-3" aria-hidden />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          )}
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl border border-border bg-card p-2 shadow-xl shadow-black/5"
        >
          <div
            ref={frameRef}
            className={cn(
              "relative w-full touch-pan-y overflow-hidden rounded-2xl bg-muted select-none",
              mode === "hover" ? "cursor-ew-resize" : dragging ? "cursor-grabbing" : "cursor-grab",
            )}
            style={{ aspectRatio }}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              fromClientX(e.clientX);
              setDragging(true);
            }}
            onPointerMove={(e) => {
              if (mode === "hover" && !dragging && e.pointerType === "mouse") fromClientX(e.clientX);
            }}
          >
            <img
              src={after.src}
              alt={after.alt}
              width={1400}
              height={Math.round(1400 / aspectRatio)}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <img
                src={before.src}
                alt={before.alt}
                width={1400}
                height={Math.round(1400 / aspectRatio)}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute inset-0 size-full object-cover grayscale-[0.6] saturate-50"
              />
            </div>

            {before.label && (
              <span
                className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur transition-opacity"
                style={{ opacity: pos < 14 ? 0 : 1 }}
              >
                {before.label}
              </span>
            )}
            {after.label && (
              <span
                className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur transition-opacity"
                style={{ opacity: pos > 86 ? 0 : 1 }}
              >
                {after.label}
              </span>
            )}

            <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.35)]" style={{ left: `${pos}%` }} />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Comparison divider"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pos)}
              aria-valuetext={`${Math.round(pos)}% ${before.label ?? "before"} shown`}
              onKeyDown={onKey}
              className={cn(
                "absolute top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-white/25 text-white shadow-lg backdrop-blur-md outline-none transition-transform",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                dragging && "scale-110",
              )}
              style={{ left: `${pos}%` }}
            >
              <ChevronsLeftRight className="size-5" aria-hidden />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
