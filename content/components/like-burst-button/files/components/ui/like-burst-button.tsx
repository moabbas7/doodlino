"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

const PARTICLES = 10;
const COLORS = ["#ff3b5c", "#ff8a00", "#ffd60a", "#ff5fa2", "#a855f7"];

export interface LikeBurstButtonProps {
  /** Starting like count. */
  count?: number;
  /** Starts liked. */
  defaultLiked?: boolean;
  onChange?: (liked: boolean, count: number) => void;
  className?: string;
}

/** A like button whose heart pops, bursts into confetti and rolls the counter to the next number. */
export function LikeBurstButton({ count = 128, defaultLiked = false, onChange, className }: LikeBurstButtonProps) {
  const [liked, setLiked] = useState(defaultLiked);
  const [n, setN] = useState(count + (defaultLiked ? 1 : 0));
  const [burst, setBurst] = useState(0);

  const toggle = () => {
    const next = !liked;
    const nextN = n + (next ? 1 : -1);
    setLiked(next);
    setN(nextN);
    if (next) setBurst((b) => b + 1);
    onChange?.(next, nextN);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      className={cn(
        "group relative inline-flex h-12 items-center gap-2.5 rounded-full border bg-card pr-5 pl-3 text-sm font-medium shadow-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        liked && "border-[#ff3b5c]/30 bg-[#ff3b5c]/[0.06]",
        className,
      )}
    >
      <span className="relative grid size-7 place-items-center">
        {/* confetti ring, re-mounted for every new like */}
        <AnimatePresence>
          {liked && (
            <motion.span key={burst} className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-[#ff3b5c]"
                initial={{ scale: 0.2, opacity: 1 }}
                animate={{ scale: 1.9, opacity: 0, borderWidth: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
              {Array.from({ length: PARTICLES }, (_, i) => {
                const a = (i / PARTICLES) * Math.PI * 2;
                const d = 22 + (i % 2) * 6;
                return (
                  <motion.span
                    key={i}
                    className="absolute top-1/2 left-1/2 size-1.5 rounded-full"
                    style={{ background: COLORS[i % COLORS.length], marginLeft: -3, marginTop: -3 }}
                    initial={{ x: 0, y: 0, scale: 0 }}
                    animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d, scale: [0, 1.2, 0] }}
                    transition={{ duration: 0.65, ease: [0.2, 0.7, 0.3, 1], delay: 0.08 }}
                  />
                );
              })}
            </motion.span>
          )}
        </AnimatePresence>
        <motion.span
          key={`${liked}-${burst}`}
          initial={liked ? { scale: 0.4 } : false}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 12 }}
          className="grid place-items-center"
        >
          <Heart
            className={cn("size-6 transition-colors", liked ? "fill-[#ff3b5c] text-[#ff3b5c]" : "text-muted-foreground group-hover:text-foreground")}
          />
        </motion.span>
      </span>

      {/* rolling counter */}
      <span className="relative h-5 overflow-hidden tabular-nums" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={n}
            className="block"
            initial={{ y: liked ? 20 : -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: liked ? -20 : 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          >
            {n.toLocaleString()}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

export default LikeBurstButton;
