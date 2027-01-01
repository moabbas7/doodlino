"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PatchApp {
  id: string;
  name: string;
  icon: LucideIcon;
  /** Colour of the cable. */
  color: string;
  /** What arrives once it is plugged in. */
  gives: string;
  on?: boolean;
}
export interface PatchBayIntegrationsProps {
  apps: PatchApp[];
  /** Order of the sockets from top to bottom, by app id. Another order than the apps makes the cables cross. */
  sockets?: string[];
  /** Name on the panel the cables go into. */
  panel: string;
  onChange?: (connected: string[]) => void;
  className?: string;
}

const ROW = 68;

function Cable({ app, from, to, width, on, onToggle }: { app: PatchApp; from: number; to: number; width: number; on: boolean; onToggle: (on: boolean) => void }) {
  const reduce = useReducedMotion();
  const x1 = 0, y1 = from * ROW + ROW / 2, y2 = to * ROW + ROW / 2;
  const home = { x: Math.min(74, width * 0.42), y: y1 + 15 };
  const x = useMotionValue(on ? width : home.x);
  const y = useMotionValue(on ? y2 : home.y);
  const drag = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(null);
  const { x: hx, y: hy } = home;

  useEffect(() => {
    if (drag.current) return;
    const go = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: on ? 190 : 120, damping: on ? 21 : 11 };
    const a = animate(x, on ? width : hx, go);
    const b = animate(y, on ? y2 : hy, go);
    return () => (a.stop(), b.stop());
  }, [on, width, y2, hx, hy, reduce, x, y]);

  // The shorter the way, the more cable is left to hang down.
  const d = useTransform([x, y], ([ex, ey]: number[]) => {
    const slack = Math.max(16, 78 - Math.hypot(ex - x1, ey - y1) * 0.14);
    return `M${x1} ${y1} C${x1 + ex * 0.36} ${y1 + slack} ${ex - Math.max(26, ex * 0.36)} ${ey + slack} ${ex - 20} ${ey}`;
  });

  const move = (e: PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.px, dy = e.clientY - g.py;
    if (!g.moved && Math.hypot(dx, dy) < 5) return;
    g.moved = true;
    x.set(Math.min(width + 8, Math.max(24, g.x + dx)));
    y.set(g.y + dy);
  };
  const up = () => {
    const g = drag.current;
    drag.current = null;
    if (!g?.moved) return;
    const near = Math.hypot(x.get() - width, y.get() - y2) < 46;
    onToggle(near);
    if (near === on) {
      // Nothing changed for React, so the plug has to be sent back from here.
      const spring = { type: "spring" as const, stiffness: 200, damping: 18 };
      animate(x, on ? width : hx, spring);
      animate(y, on ? y2 : hy, spring);
    }
  };

  return (
    <g>
      <motion.path d={d} fill="none" stroke="rgb(0 0 0 / 0.16)" strokeWidth="7" strokeLinecap="round" transform="translate(0 5)" />
      <motion.path d={d} fill="none" stroke={app.color} strokeWidth="6" strokeLinecap="round" />
      {on && !reduce && <motion.path d={d} fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray="0.1 24.9" initial={{ strokeDashoffset: 0 }} animate={{ strokeDashoffset: -25 }} transition={{ duration: 0.9, ease: "linear", repeat: Infinity }} />}
      <motion.g
        style={{ x, y }}
        onPointerDown={(e) => {
          drag.current = { px: e.clientX, py: e.clientY, x: x.get(), y: y.get(), moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="cursor-grab touch-none active:cursor-grabbing"
      >
        <rect x="-40" y="-22" width="52" height="44" fill="transparent" />
        <rect x="-24" y="-9" width="22" height="18" rx="5" fill={app.color} />
        <rect x="-24" y="-9" width="22" height="7" rx="4" fill="#fff" opacity="0.25" />
        <rect x="-2" y="-4.5" width="12" height="9" rx="2" className="fill-[#a3a3ab]" />
      </motion.g>
    </g>
  );
}

/**
 * Integrations as a patch bay: every app has a cable, and connecting it means plugging it in.
 * Drag the plug into its socket or use the switch; light runs along the cables that are live.
 */
export default function PatchBayIntegrations({ apps, sockets, panel, onChange, className }: PatchBayIntegrationsProps) {
  const id = useId();
  const gap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [live, setLive] = useState(() => apps.filter((a) => a.on).map((a) => a.id));
  const order = sockets ?? apps.map((a) => a.id);

  useEffect(() => {
    if (!gap.current) return;
    const see = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    see.observe(gap.current);
    return () => see.disconnect();
  }, []);

  const toggle = (app: string, on: boolean) => {
    const next = on ? [...live.filter((l) => l !== app), app] : live.filter((l) => l !== app);
    if (next.length === live.length && on === live.includes(app)) return;
    setLive(next);
    onChange?.(next);
  };

  return (
    <div className={cn("flex w-full max-w-3xl select-none", className)}>
      <ul className="relative z-10 shrink-0">
        {apps.map((a) => {
          const on = live.includes(a.id);
          return (
            <li key={a.id} style={{ height: ROW }} className="flex items-center">
              <button type="button" role="switch" aria-checked={on} aria-describedby={`${id}-${a.id}`} onClick={() => toggle(a.id, !on)} className="flex items-center rounded-2xl border bg-background outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring max-sm:h-[62px] max-sm:w-[74px] max-sm:flex-col max-sm:justify-center max-sm:gap-1 sm:h-13 sm:w-52 sm:gap-2.5 sm:pl-2 sm:pr-4">
                <span className="grid size-7 shrink-0 place-items-center rounded-[9px] text-white sm:size-9 sm:rounded-[10px]" style={{ background: a.color }}>
                  <a.icon className="size-[18px]" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium leading-tight sm:text-sm">{a.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div ref={gap} className="relative min-w-0 flex-1">
        {width > 0 && (
          <svg width={width} height={apps.length * ROW} aria-hidden="true" className="absolute left-0 top-0 z-20 overflow-visible [pointer-events:none] [&_g]:[pointer-events:auto]">
            {apps.map((a, i) => (
              <Cable key={a.id} app={a} from={i} to={order.indexOf(a.id)} width={width + 14} on={live.includes(a.id)} onToggle={(on) => toggle(a.id, on)} />
            ))}
          </svg>
        )}
      </div>
      <div role="group" aria-label={panel} className="relative w-[150px] shrink-0 rounded-3xl bg-[#1c1c21] text-white shadow-xl shadow-black/20 dark:bg-[#2b2b33] sm:w-60">
        <p className="absolute inset-x-0 -top-9 text-center text-sm font-semibold text-foreground">{panel}</p>
        <ul>
          {order.map((s) => {
            const a = apps.find((o) => o.id === s);
            if (!a) return null;
            const on = live.includes(s);
            return (
              <li key={s} id={`${id}-${s}`} style={{ height: ROW }} className="flex items-center gap-2 pl-2 pr-3 sm:gap-4 sm:pr-5">
                <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-[#33333b] shadow-[inset_0_2px_4px_rgb(0_0_0/0.6)]">
                  <span className="size-3 rounded-full bg-black" />
                </span>
                <span className={cn("min-w-0 flex-1 text-xs leading-tight transition-colors sm:text-sm", on ? "text-white" : "text-white/50")}>{a.gives}</span>
                <span className="size-2 shrink-0 rounded-full transition-all" style={on ? { background: "#5df2a0", boxShadow: "0 0 10px #5df2a0" } : { background: "#4a4a54" }}>
                  <span className="sr-only">{on ? ", connected" : ", not connected"}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
