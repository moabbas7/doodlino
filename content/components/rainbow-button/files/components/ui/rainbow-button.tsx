"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface RainbowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "solid" is dark with a rainbow rim; "outline" keeps the page colour inside. */
  variant?: "solid" | "outline";
  size?: "sm" | "md" | "lg";
}

// Written on each animated layer itself: --rb-angle must resolve where the animation runs.
const RAINBOW =
  "conic-gradient(from var(--rb-angle), #ff4d6d, #ff9f1c, #ffe14d, #3ddc97, #2ec4ff, #7b61ff, #ff4dd8, #ff4d6d)";

const sizes = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-[15px]",
  lg: "h-13 px-8 text-base",
};

/**
 * A button wrapped in a slowly turning rainbow rim with a soft glow underneath.
 * The colours move with a CSS animation only, so it costs nothing on the main thread,
 * and it stops for people who prefer reduced motion.
 */
const RainbowButton = forwardRef<HTMLButtonElement, RainbowButtonProps>(function RainbowButton(
  { variant = "solid", size = "md", className, children, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "group/rb relative isolate inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-transform outline-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        sizes[size],
        variant === "solid" ? "text-white dark:text-neutral-950" : "text-foreground",
        className,
      )}
      {...props}
    >
      {/* glow */}
      <span
        aria-hidden
        className="rb-spin absolute inset-x-3 -bottom-2 -z-20 h-1/2 rounded-full opacity-60 blur-xl transition-opacity group-hover/rb:opacity-90"
        style={{ background: RAINBOW }}
      />
      {/* rim */}
      <span aria-hidden className="rb-spin absolute inset-0 -z-10 rounded-full p-[2px]" style={{ background: RAINBOW }}>
        <span
          className={cn(
            "block size-full rounded-full",
            variant === "solid" ? "bg-neutral-950 dark:bg-white" : "bg-background",
          )}
        />
      </span>
      {children}
      <style>{`
        @property --rb-angle { syntax: "<angle>"; inherits: true; initial-value: 0deg; }
        .rb-spin { animation: rb-turn 3.2s linear infinite; }
        @keyframes rb-turn { to { --rb-angle: 360deg; } }
        @media (prefers-reduced-motion: reduce) { .rb-spin { animation: none; } }
      `}</style>
    </button>
  );
});

export default RainbowButton;
