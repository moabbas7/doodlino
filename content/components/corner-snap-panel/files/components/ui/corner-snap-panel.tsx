"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useDragControls, useMotionValue, useReducedMotion } from "motion/react";
import { GripHorizontal, Maximize2, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export type PanelCorner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface CornerSnapPanelProps {
  title: string;
  /** Shown next to the title while the panel is folded up. */
  summary?: ReactNode;
  children: ReactNode;
  defaultCorner?: PanelCorner;
  defaultFolded?: boolean;
  /** Distance from the edges, in pixels. */
  inset?: number;
  onCornerChange?: (corner: PanelCorner) => void;
  className?: string;
}

/**
 * A small window that floats over its container. Drag it by the bar and throw it: it lands in the
 * corner it was heading for. Fold it up and only the bar stays. Arrow keys on the grip move it too.
 * Its container needs `relative`.
 */
export default function CornerSnapPanel({ title, summary, children, defaultCorner = "bottom-right", defaultFolded = false, inset = 16, onCornerChange, className }: CornerSnapPanelProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const panel = useRef<HTMLElement>(null);
  const grab = useDragControls();
  const [corner, setCorner] = useState<PanelCorner>(defaultCorner);
  const [folded, setFolded] = useState(defaultFolded);
  const [held, setHeld] = useState(false);
  // The panel hangs in its corner; x and y are only how far it is away from there.
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const land = (next: PanelCorner) => {
    const el = panel.current;
    const box = el?.offsetParent;
    if (!el || !box) return;
    const wide = box.clientWidth - el.offsetWidth - inset * 2;
    const high = box.clientHeight - el.offsetHeight - inset * 2;
    // Same place on screen, but counted from the new corner.
    x.set(x.get() + ((corner.endsWith("right") ? 1 : 0) - (next.endsWith("right") ? 1 : 0)) * wide);
    y.set(y.get() + ((corner.startsWith("bottom") ? 1 : 0) - (next.startsWith("bottom") ? 1 : 0)) * high);
    const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 320, damping: 30 };
    animate(x, 0, spring);
    animate(y, 0, spring);
    setCorner(next);
    if (next !== corner) onCornerChange?.(next);
  };
  const thrown = (vx: number, vy: number) => {
    const el = panel.current;
    const box = el?.offsetParent;
    if (!el || !box) return;
    // Where it would be a fifth of a second from now decides.
    const cx = el.offsetLeft + el.offsetWidth / 2 + x.get() + vx * 0.2;
    const cy = el.offsetTop + el.offsetHeight / 2 + y.get() + vy * 0.2;
    land(`${cy < box.clientHeight / 2 ? "top" : "bottom"}-${cx < box.clientWidth / 2 ? "left" : "right"}`);
  };
  const onKey = (e: KeyboardEvent) => {
    const [v, h] = corner.split("-");
    const next = { ArrowLeft: `${v}-left`, ArrowRight: `${v}-right`, ArrowUp: `top-${h}`, ArrowDown: `bottom-${h}` }[e.key];
    if (!next) return;
    e.preventDefault();
    land(next as PanelCorner);
  };

  return (
    <motion.section
      ref={panel}
      aria-labelledby={`${id}-title`}
      drag
      dragListener={false}
      dragControls={grab}
      dragMomentum={false}
      onDragStart={() => setHeld(true)}
      onDragEnd={(_, info) => {
        setHeld(false);
        thrown(info.velocity.x, info.velocity.y);
      }}
      style={{ x, y, [corner.startsWith("top") ? "top" : "bottom"]: inset, [corner.endsWith("left") ? "left" : "right"]: inset }}
      className={cn("absolute z-20 w-72 max-w-[calc(100%-2rem)] overflow-hidden rounded-2xl border bg-popover text-popover-foreground transition-shadow duration-200", held ? "shadow-2xl shadow-black/25" : "shadow-lg shadow-black/10", className)}
    >
      <div onPointerDown={(e) => !(e.target as Element).closest("[data-no-drag]") && grab.start(e)} className={cn("flex h-11 touch-none select-none items-center gap-2 pl-1.5 pr-1.5", held ? "cursor-grabbing" : "cursor-grab")}>
        <button type="button" onKeyDown={onKey} aria-label={`Move ${title}, now ${corner.replace("-", " ")}`} aria-describedby={`${id}-how`} className="grid size-8 cursor-[inherit] place-items-center rounded-lg text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <GripHorizontal className="size-4" aria-hidden="true" />
        </button>
        <span id={`${id}-how`} className="sr-only">
          Use the arrow keys
        </span>
        <h2 id={`${id}-title`} className="min-w-0 flex-1 truncate text-sm font-semibold">
          {title}
        </h2>
        {folded && summary && <span className="text-sm tabular-nums text-muted-foreground">{summary}</span>}
        <button type="button" data-no-drag="" aria-expanded={!folded} aria-controls={`${id}-body`} aria-label={folded ? `Open ${title}` : `Fold ${title}`} onClick={() => setFolded(!folded)} className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {folded ? <Maximize2 className="size-3.5" aria-hidden="true" /> : <Minus className="size-4" aria-hidden="true" />}
        </button>
      </div>
      <div id={`${id}-body`}>
        <AnimatePresence initial={false}>
          {!folded && (
            <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38 }} className="overflow-hidden">
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
