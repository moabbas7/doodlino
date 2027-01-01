"use client";

import { Cpu, Gauge, Lock, Sparkles, Workflow } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface PointerGlowBorderProps {
  children?: ReactNode;
  /** Width of the lit arc in degrees. */
  spread?: number;
  /** How far outside the box (px) the pointer still lights the border. */
  proximity?: number;
  /** Fraction (0-1) of the box's centre where the glow switches off. */
  inactiveZone?: number;
  borderWidth?: number;
  /** Colours of the lit arc, from edge to centre. */
  colors?: string[];
  /** 0-1. Higher follows the pointer faster. */
  easing?: number;
  /** Corner radius in px, shared by the glow and the content. */
  radius?: number;
  /** Glow strength (0-1) while the pointer is away. */
  restingOpacity?: number;
  /** Where the arc sits before the pointer moves, in degrees (0 = top). */
  initialAngle?: number;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
}

const DEFAULT_COLORS = ["#dd7bbb", "#d79f1e", "#5a922c", "#4c7894"];

export default function PointerGlowBorder({
  children,
  spread = 40,
  proximity = 64,
  inactiveZone = 0.1,
  borderWidth = 2,
  colors = DEFAULT_COLORS,
  easing = 0.14,
  radius = 20,
  restingOpacity = 0,
  initialAngle = 0,
  disabled = false,
  className,
  contentClassName,
}: PointerGlowBorderProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || disabled) return;
    const noHover = window.matchMedia("(hover: none)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (noHover.matches || reduced.matches) return;

    let target = initialAngle;
    let angle = initialAngle;
    let targetOn = restingOpacity;
    let on = restingOpacity;
    let raf = 0;
    let running = false;

    const frame = () => {
      let delta = ((target - angle + 540) % 360) - 180;
      if (Math.abs(delta) < 0.05) delta = 0;
      angle = (angle + delta * easing + 360) % 360;
      on += (targetOn - on) * Math.min(1, easing * 1.6);
      el.style.setProperty("--glow-angle", `${angle}deg`);
      el.style.setProperty("--glow-on", on.toFixed(3));
      if (Math.abs(delta) > 0.05 || Math.abs(targetOn - on) > 0.005) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const near =
        e.clientX > r.left - proximity && e.clientX < r.right + proximity && e.clientY > r.top - proximity && e.clientY < r.bottom + proximity;
      const dead = Math.hypot(e.clientX - cx, e.clientY - cy) < 0.5 * Math.min(r.width, r.height) * inactiveZone;
      targetOn = near && !dead ? 1 : restingOpacity;
      if (near) target = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
      kick();
    };
    const onLeave = () => {
      targetOn = restingOpacity;
      kick();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [disabled, easing, inactiveZone, initialAngle, proximity, restingOpacity]);

  const stops = colors
    .map((c, i) => `${c} ${((i / Math.max(1, colors.length - 1)) * 100).toFixed(0)}%`)
    .join(", ");

  const glowStyle: CSSProperties = {
    padding: borderWidth,
    borderRadius: radius,
    background: `conic-gradient(from calc(var(--glow-angle, 0deg) - ${spread}deg), transparent 0deg, ${colors[0]} ${spread * 0.5}deg, ${colors[Math.floor(colors.length / 2)] ?? colors[0]} ${spread}deg, ${colors[colors.length - 1]} ${spread * 1.5}deg, transparent ${spread * 2}deg, transparent 360deg)`,
    opacity: "var(--glow-on, 0)",
    WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
    WebkitMaskComposite: "xor",
    mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
  };

  return (
    <div
      ref={rootRef}
      className={cn("group/glow relative", className)}
      style={{
        borderRadius: radius,
        ["--glow-angle" as string]: `${initialAngle}deg`,
        ["--glow-on" as string]: restingOpacity,
      }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] border border-border" />
      <div aria-hidden className="pointer-events-none absolute inset-0 will-change-[opacity]" style={glowStyle} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 blur-xl transition-opacity group-focus-within/glow:opacity-30"
        style={{ borderRadius: radius, background: `linear-gradient(135deg, ${stops})` }}
      />
      <div
        className={cn("relative h-full overflow-hidden bg-card text-card-foreground", contentClassName)}
        style={{ borderRadius: Math.max(0, radius - borderWidth), margin: borderWidth }}
      >
        {children ?? (
          <div className="flex h-full flex-col gap-3 p-6">
            <span className="flex size-10 items-center justify-center rounded-lg border border-border bg-muted">
              <Sparkles className="size-5" aria-hidden />
            </span>
            <h3 className="text-lg font-semibold tracking-tight">Move your pointer nearby</h3>
            <p className="text-sm text-muted-foreground">The border lights up on the side closest to the cursor and glides after it.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Ready-made feature tile to pair with the glow border. */
export function GlowFeature({ icon: Icon = Cpu, title, body }: { icon?: typeof Cpu; title: string; body: string }) {
  return (
    <div className="flex h-full flex-col justify-between gap-6 p-6">
      <span className="flex size-10 items-center justify-center rounded-lg border border-border bg-muted">
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        <h3 className="text-base font-semibold tracking-tight sm:text-lg">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}

export const glowIcons = { Cpu, Gauge, Lock, Sparkles, Workflow };
