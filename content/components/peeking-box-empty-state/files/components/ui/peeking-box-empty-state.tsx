"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface PeekingBoxEmptyStateProps {
  title: string;
  text: string;
  /** Buttons or links under the text. */
  children?: ReactNode;
  /** Colour of the box; its shades are mixed from it. */
  color?: string;
  className?: string;
}

/**
 * An empty state somebody lives in: two eyes look out of the box, follow the pointer and blink.
 * Come too close to the box and they duck, wait a moment, and look out again.
 */
export default function PeekingBoxEmptyState({ title, text, children, color = "#d8a768", className }: PeekingBoxEmptyStateProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduce = useReducedMotion();
  const box = useRef<SVGSVGElement>(null);
  const [away, setAway] = useState(false);
  const [side, setSide] = useState(0);
  const [blink, setBlink] = useState(false);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const soft = { stiffness: 220, damping: 22 };
  const x = useSpring(px, soft);
  const y = useSpring(py, soft);
  const lean = useTransform(x, [-7, 7], [-5, 5]);

  useEffect(() => {
    if (reduce) return;
    const look = (e: PointerEvent) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.4);
      const far = Math.hypot(dx, dy) || 1;
      const pull = Math.min(1, far / 140);
      px.set((dx / far) * 7 * pull);
      py.set((dy / far) * 6 * pull);
    };
    let timer: ReturnType<typeof setTimeout>;
    const next = (n: number) => {
      // Uneven gaps, so that it does not tick like a clock.
      timer = setTimeout(() => {
        setBlink(true);
        timer = setTimeout(() => (setBlink(false), next(n + 1)), 130);
      }, [2600, 4100, 700, 3300, 5200][n % 5]);
    };
    next(0);
    window.addEventListener("pointermove", look, { passive: true });
    return () => (clearTimeout(timer), window.removeEventListener("pointermove", look));
  }, [reduce, px, py]);

  // Back after a while, on another side of the box.
  useEffect(() => {
    if (!away) return;
    const timer = setTimeout(() => {
      setSide((s) => (s === 0 ? 34 : s > 0 ? -30 : 0));
      setAway(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [away]);

  const mix = (other: string, share: number) => `color-mix(in oklab, ${color}, ${other} ${share}%)`;
  return (
    <section aria-labelledby={`${id}-title`} className={cn("flex w-full max-w-md flex-col items-center text-center", className)}>
      <svg ref={box} viewBox="0 0 260 214" aria-hidden="true" className="w-60 overflow-visible sm:w-64">
        <defs>
          <clipPath id={`${id}-in`}>
            <path d="M-60-60H320V116H214L130 128 46 116H-60Z" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="204" rx="104" ry="8" className="fill-black/10 dark:fill-black/40" />
        <g onPointerEnter={(e) => e.pointerType === "mouse" && !reduce && setAway(true)} onPointerDown={() => !reduce && setAway(true)}>
          {/* Back wall and the two flaps behind */}
          <path d="M46 92 130 80 214 92V120L130 132 46 120Z" fill={mix("black", 52)} />
          <path d="M46 92 130 80 112 52 26 66Z" fill={mix("black", 14)} />
          <path d="M214 92 130 80 150 52 236 66Z" fill={mix("black", 8)} />
          <g clipPath={`url(#${id}-in)`}>
            <motion.g initial={false} animate={{ x: side, y: away ? 74 : 0 }} transition={{ x: { duration: 0 }, y: away ? { duration: 0.14, ease: "easeIn" } : { type: "spring", stiffness: 210, damping: 17 } }}>
              <motion.g style={{ rotate: lean, transformOrigin: "130px 120px" }}>
                <path d="M88 150V98q0-38 42-38t42 38v52Z" className="fill-[#26232b] dark:fill-[#4a4456]" />
                <path d="M97 78 90 50 116 64M163 78l7-28-26 14" className="fill-[#26232b] dark:fill-[#4a4456]" />
                <motion.g initial={false} animate={{ scaleY: blink ? 0.08 : 1 }} transition={{ duration: 0.06 }} style={{ transformOrigin: "130px 92px" }}>
                  {[114, 146].map((cx) => (
                    <g key={cx}>
                      <circle cx={cx} cy="92" r="13" fill="#fff" />
                      <motion.g style={{ x, y }}>
                        <circle cx={cx} cy="92" r="6.5" fill="#17141c" />
                        <circle cx={cx + 2.2} cy="89.6" r="2" fill="#fff" />
                      </motion.g>
                    </g>
                  ))}
                </motion.g>
              </motion.g>
            </motion.g>
          </g>
          {/* Front of the box */}
          <path d="M46 116 130 128V206L52 190q-6-1-6-7Z" fill={color} />
          <path d="M214 116 130 128V206l78-16q6-1 6-7Z" fill={mix("black", 12)} />
          <path d="M46 116 130 128 112 152 22 138Z" fill={mix("white", 22)} />
          <path d="M214 116 130 128 150 152 238 138Z" fill={mix("white", 12)} />
          <path d="M152 178l22-4M152 187l14-2.6" stroke={mix("black", 45)} strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
      <h2 id={`${id}-title`} className="mt-7 text-balance text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-2 max-w-sm text-pretty text-muted-foreground">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </section>
  );
}
