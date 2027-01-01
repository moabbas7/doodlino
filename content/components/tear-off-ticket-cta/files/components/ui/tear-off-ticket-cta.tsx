"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface TearOffTicketCtaProps {
  title: string;
  text: string;
  /** Short facts printed on the ticket: date, place, price. */
  facts: { label: string; value: string }[];
  /** On the stub, before and after it is torn off. */
  action: string;
  /** What comes to light where the stub was. */
  claimed: ReactNode;
  color?: string;
  onClaim?: () => void;
  className?: string;
}

/** The ragged edge that stays behind: distance from the tear in pixels, height in percent. */
const TEETH = Array.from({ length: 25 }, (_, i) => [i % 2 ? 5 + ((i * 7) % 4) : 1 + ((i * 5) % 3), (i / 24) * 100]);

/**
 * A call to action you tear off. Pull the stub or press it: it rips along the perforation, drops
 * away, and what they get is printed underneath.
 */
export default function TearOffTicketCta({ title, text, facts, action, claimed, color = "#f2b632", onClaim, className }: TearOffTicketCtaProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [torn, setTorn] = useState(false);
  const pulled = useRef(false);
  const [lifted, setLifted] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // Pulling opens the tear from the top, like paper does.
  const rotate = useTransform([x, y], ([dx, dy]: number[]) => Math.min(16, Math.max(-2, dx * 0.09 + dy * 0.05)));

  const tear = () => {
    if (torn) return;
    setTorn(true);
    onClaim?.();
  };

  return (
    <section aria-labelledby={`${id}-title`} className={cn("w-full max-w-4xl text-[#22190a]", className)}>
      <div className="flex flex-col drop-shadow-[0_12px_16px_rgb(0_0_0/0.14)] sm:flex-row">
        <div style={{ background: color }} className="flex-1 rounded-t-3xl p-7 [mask-image:radial-gradient(circle_11px_at_0_100%,transparent_98%,black),radial-gradient(circle_11px_at_100%_100%,transparent_98%,black)] [mask-composite:intersect] sm:rounded-bl-3xl sm:rounded-tr-none sm:p-10 sm:[mask-image:radial-gradient(circle_12px_at_100%_0,transparent_98%,black),radial-gradient(circle_12px_at_100%_100%,transparent_98%,black)]">
          <h2 id={`${id}-title`} className="text-balance text-3xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            {title}
          </h2>
          <p className="mt-4 max-w-md text-pretty sm:text-lg">{text}</p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-sm opacity-75">{f.label}</dt>
                <dd className="text-lg font-semibold tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative min-h-44 sm:min-h-0 sm:w-64">
          <div role="status" className={cn("absolute inset-1 grid place-items-center rounded-b-3xl border-2 border-dashed border-foreground/25 bg-background p-6 text-center text-foreground sm:rounded-bl-none sm:rounded-tr-3xl", !torn && !lifted && "invisible")}>
            {torn && claimed}
          </div>
          <AnimatePresence>
            {!torn && (
              <motion.button
                type="button"
                drag={!reduce}
                dragSnapToOrigin
                dragElastic={0.6}
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                onPointerDown={() => (pulled.current = false)}
                onDragStart={() => {
                  pulled.current = true;
                  setLifted(true);
                }}
                onDragEnd={() => Math.hypot(x.get(), y.get()) > 55 && tear()}
                onDragTransitionEnd={() => setLifted(false)}
                onClick={() => !pulled.current && tear()}
                style={{ x, y, rotate, background: color, transformOrigin: "0% 100%" }}
                exit={reduce ? { opacity: 0 } : { x: [null, 40, 90], y: [null, -16, 520], rotate: [null, 14, 52], opacity: [1, 1, 0], transition: { duration: 0.85, times: [0, 0.28, 1], ease: ["easeOut", "easeIn"] } }}
                className="absolute inset-0 z-10 grid cursor-grab touch-pan-y place-items-center rounded-b-3xl border-t-2 border-dashed border-[#22190a]/45 p-6 text-center [mask-image:radial-gradient(circle_11px_at_0_0,transparent_98%,black),radial-gradient(circle_11px_at_100%_0,transparent_98%,black)] [mask-composite:intersect] focus-visible:outline-none active:cursor-grabbing sm:rounded-bl-none sm:rounded-tr-3xl sm:border-l-2 sm:border-t-0 sm:[mask-image:radial-gradient(circle_12px_at_0_0,transparent_98%,black),radial-gradient(circle_12px_at_0_100%,transparent_98%,black)] [&:focus-visible>span]:ring-4"
              >
                <span className="rounded-full bg-[#22190a] px-6 py-3.5 font-semibold text-white ring-[#22190a]/35 transition-shadow">{action}</span>
              </motion.button>
            )}
          </AnimatePresence>
          {torn && <span aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-2.5 sm:block" style={{ background: color, clipPath: `polygon(0 0, ${TEETH.map(([tx, ty]) => `${tx}px ${ty}%`).join()}, 0 100%)` }} />}
        </div>
      </div>
    </section>
  );
}
