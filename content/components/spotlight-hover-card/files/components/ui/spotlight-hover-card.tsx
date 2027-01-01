"use client";

import { Zap } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SpotlightHoverCardProps {
  children?: ReactNode;
  /** Any CSS colour for the spotlight. */
  color?: string;
  /** Diameter of the spotlight in px. */
  size?: number;
  /** Strength of the fill spotlight, 0-1. */
  intensity?: number;
  /** Also light up the border under the pointer. */
  border?: boolean;
 /** Keep the spotlight on at this spot (0-1 fractions of width and height) while the pointer is away. */
  restingSpot?: [number, number];
  as?: "div" | "article" | "section" | "li";
  className?: string;
}

export default function SpotlightHoverCard({
  children,
  color = "rgba(120, 119, 255, 0.55)",
  size = 360,
  intensity = 0.35,
  border = true,
  restingSpot,
  as: Tag = "div",
  className,
}: SpotlightHoverCardProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const restX = restingSpot?.[0];
  const restY = restingSpot?.[1];
  const fillRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let x = 0;
    let y = 0;

    const place = () => {
      raf = 0;
      if (fillRef.current) fillRef.current.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`;
      if (edgeRef.current) edgeRef.current.style.transform = `translate3d(${x - size * 0.4}px, ${y - size * 0.4}px, 0)`;
    };
    const show = (v: boolean) => {
      if (fillRef.current) fillRef.current.style.opacity = v ? String(intensity) : "0";
      if (edgeRef.current) edgeRef.current.style.opacity = v ? "1" : "0";
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      if (reduced) {
        x = r.width / 2;
        y = r.height / 2;
      }
      if (!raf) raf = requestAnimationFrame(place);
    };
    const onEnter = (e: PointerEvent) => {
      onMove(e);
      show(true);
    };
    const rest = () => {
      if (restX == null || restY == null) return show(false);
      const r = el.getBoundingClientRect();
      x = r.width * restX;
      y = r.height * restY;
      place();
      show(true);
    };
    const onLeave = () => rest();
    rest();
    const onFocusIn = () => {
      const r = el.getBoundingClientRect();
      x = r.width / 2;
      y = r.height / 2;
      place();
      show(true);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) rest();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
    };
  }, [intensity, restX, restY, size]);

  const blob: CSSProperties = {
    width: size,
    height: size,
    background: `radial-gradient(circle at center, ${color} 0%, transparent 65%)`,
    opacity: 0,
  };

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        rootRef.current = node;
      }}
      className={cn(
        "group/spot relative isolate overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
        <div
          ref={fillRef}
          className="absolute top-0 left-0 rounded-full transition-opacity duration-300 will-change-transform motion-reduce:transition-none"
          style={blob}
        />
      </div>
      {border && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]"
          style={{
            padding: 1,
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
          }}
        >
          <div
            ref={edgeRef}
            className="absolute top-0 left-0 rounded-full transition-opacity duration-300 will-change-transform motion-reduce:transition-none"
            style={{ ...blob, width: size * 0.8, height: size * 0.8, background: `radial-gradient(circle at center, ${color} 0%, transparent 60%)`, filter: "saturate(1.6) brightness(1.4)" }}
          />
        </div>
      )}
      {children ?? (
        <div className="flex flex-col gap-4 p-6">
          <span className="flex size-10 items-center justify-center rounded-lg border border-border bg-muted">
            <Zap className="size-5" aria-hidden />
          </span>
          <div>
            <h3 className="text-lg font-semibold tracking-tight">Hover to light it up</h3>
            <p className="mt-1 text-sm text-muted-foreground">A soft spotlight follows the pointer and catches the border as it passes.</p>
          </div>
        </div>
      )}
    </Tag>
  );
}
