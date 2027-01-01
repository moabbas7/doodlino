import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface OrbitRingSpinnerProps {
  /** Preset size or a pixel number. */
  size?: "xs" | "sm" | "md" | "lg" | "xl" | number;
  /** orbit: arc with a satellite dot. twin: two counter-rotating arcs. dots: three dots chasing each other. */
  variant?: "orbit" | "twin" | "dots";
  /** Colour from the theme. "current" follows the surrounding text colour. */
  tone?: "primary" | "muted" | "current" | "success" | "warning" | "destructive";
  /** 0 to 100 for a determinate progress ring. Leave undefined to spin. */
  value?: number;
  /** Show the percentage inside the ring (determinate, md and up). */
  showValue?: boolean;
  /** Accessible name, also shown as a caption when `caption` is true. */
  label?: string;
  caption?: boolean;
  /** Seconds per turn. */
  speed?: number;
  className?: string;
}

const SIZES = { xs: 16, sm: 20, md: 32, lg: 48, xl: 72 } as const;
const TONES = {
  primary: "text-primary",
  muted: "text-muted-foreground",
  current: "text-current",
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-500 dark:text-amber-400",
  destructive: "text-destructive",
} as const;

export default function OrbitRingSpinner({
  size = "md",
  variant = "orbit",
  tone = "primary",
  value,
  showValue = true,
  label = "Loading",
  caption = false,
  speed = 0.9,
  className,
}: OrbitRingSpinnerProps) {
  const px = typeof size === "number" ? size : SIZES[size];
  const stroke = Math.max(2, Math.round(px / 11));
  const r = 50 - (stroke / px) * 50 - 1;
  const circ = 2 * Math.PI * r;
  const determinate = typeof value === "number" && Number.isFinite(value);
  const pct = determinate ? Math.min(100, Math.max(0, value)) : 0;
  const sw = (stroke / px) * 100;
  const spin = "animate-spin motion-reduce:animate-pulse";

  let graphic: ReactNode;
  if (determinate) {
    graphic = (
      <>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth={sw} />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - pct / 100)}
            className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
          />
        </svg>
        {showValue && px >= 40 && (
          <span
            className="absolute inset-0 flex items-center justify-center font-semibold text-foreground tabular-nums"
            style={{ fontSize: Math.max(10, px * 0.24) }}
          >
            {Math.round(pct)}%
          </span>
        )}
      </>
    );
  } else if (variant === "twin") {
    graphic = (
      <>
        <svg viewBox="0 0 100 100" className={cn("absolute inset-0 size-full", spin)} style={{ animationDuration: `${speed}s` }} aria-hidden>
          <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${circ * 0.3} ${circ}`} />
        </svg>
        <svg
          viewBox="0 0 100 100"
          className={cn("absolute inset-[22%] size-[56%]", spin)}
          style={{ animationDuration: `${speed * 1.4}s`, animationDirection: "reverse" }}
          aria-hidden
        >
          <circle cx="50" cy="50" r={44} fill="none" stroke="currentColor" strokeOpacity={0.55} strokeWidth={sw * 1.6} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 44 * 0.45} ${2 * Math.PI * 44}`} />
        </svg>
      </>
    );
  } else if (variant === "dots") {
    const dot = Math.max(3, Math.round(px / 5.5));
    graphic = (
      <>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden
            className={cn("absolute inset-0", spin)}
            style={{
              animationDuration: `${speed * 1.3}s`,
              animationDelay: `${-i * 0.12}s`,
              animationTimingFunction: "cubic-bezier(0.55, 0.15, 0.45, 0.85)",
            }}
          >
            <span
              className="absolute left-1/2 -translate-x-1/2 rounded-full bg-current"
              style={{ width: dot, height: dot, top: 0, opacity: 1 - i * 0.28, transform: `translateX(-50%) scale(${1 - i * 0.18})` }}
            />
          </span>
        ))}
      </>
    );
  } else {
    graphic = (
      <svg viewBox="0 0 100 100" className={cn("size-full", spin)} style={{ animationDuration: `${speed}s` }} aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth={sw} />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={`${circ * 0.28} ${circ}`}
        />
        <circle cx={50 + r * Math.cos(0.28 * 2 * Math.PI)} cy={50 + r * Math.sin(0.28 * 2 * Math.PI)} r={sw * 0.95} fill="currentColor" />
      </svg>
    );
  }

  return (
    <span
      role={determinate ? "progressbar" : "status"}
      aria-label={label}
      aria-busy={!determinate || pct < 100 ? true : undefined}
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? 100 : undefined}
      aria-valuenow={determinate ? Math.round(pct) : undefined}
      className={cn("inline-flex items-center gap-2.5 align-middle", TONES[tone], className)}
    >
      <span className="relative inline-block shrink-0" style={{ width: px, height: px }}>
        {graphic}
      </span>
      {caption ? (
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );
}
