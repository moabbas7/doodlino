"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export type DrawerSide = "bottom" | "top" | "left" | "right";

export interface SnapPointSheetDrawerProps {
  /** Controlled open state. Leave undefined to let the drawer manage itself. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Edge the drawer slides in from. */
  side?: DrawerSide;
  /** Bottom sheets only: visible heights as fractions of the viewport, e.g. [0.4, 0.9]. */
  snapPoints?: number[];
  /** Index into snapPoints the sheet opens at. */
  defaultSnap?: number;
  title?: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  /** Label of the built-in trigger button. Pass null to render no trigger (e.g. when you control `open`). */
  triggerLabel?: string | null;
  className?: string;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const noopSubscribe = () => () => {};

function useMounted() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

const enterFrom: Record<DrawerSide, { x?: string; y?: string }> = {
  bottom: { y: "100%" },
  top: { y: "-100%" },
  left: { x: "-100%" },
  right: { x: "100%" },
};

interface PanelProps {
  side: DrawerSide;
  snaps: number[];
  defaultSnap: number;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  reduce: boolean;
  className?: string;
}

function DrawerPanel({ side, snaps, defaultSnap, title, description, children, footer, onClose, reduce, className }: PanelProps) {
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; last: number; lastT: number; v: number } | null>(null);
  const justDragged = useRef(false);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  const [snap, setSnap] = useState(Math.min(Math.max(defaultSnap, 0), snaps.length - 1));
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const titleId = useId();
  const descId = useId();
  const isBottom = side === "bottom";
  const vertical = side === "bottom" || side === "top";
  const maxSnap = snaps[snaps.length - 1];

  // Focus the first control, trap Tab, close on Escape, lock page scroll and restore focus on close.
  useEffect(() => {
    const node = panel.current;
    const previous = document.activeElement as HTMLElement | null;
    const first = node?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? node)?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !node) return;
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const a = items[0];
      const b = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === a || !node.contains(document.activeElement))) {
        e.preventDefault();
        b.focus();
      } else if (!e.shiftKey && document.activeElement === b) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  const axis = (e: ReactPointerEvent) => (vertical ? e.clientY : e.clientX);
  // +1 when moving in the closing direction increases the coordinate.
  const closeSign = side === "bottom" || side === "right" ? 1 : -1;

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button:not([data-drawer-handle]), a, input, textarea, select, [data-drawer-body]")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = axis(e);
    drag.current = { start: p, last: p, lastT: e.timeStamp, v: 0 };
    setDragging(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const p = axis(e);
    const dt = Math.max(e.timeStamp - d.lastT, 1);
    d.v = (p - d.last) / dt;
    d.last = p;
    d.lastT = e.timeStamp;
    let delta = (p - d.start) * closeSign; // positive = toward closing
    if (delta < 0) {
      // Opening direction: free up to the largest snap point on bottom sheets, rubber band after that.
      const room = isBottom ? (maxSnap - snaps[snap]) * window.innerHeight : 0;
      const over = -delta - room;
      if (over > 0) delta = -(room + over * 0.2);
    }
    setOffset(delta * closeSign);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!d) return;
    const moved = offset * closeSign;
    const velocity = d.v * closeSign; // px per ms, positive = toward closing
    setOffset(0);
    if (Math.abs(moved) < 3) return;
    justDragged.current = true;

    if (isBottom) {
      const vh = window.innerHeight;
      const visible = snaps[snap] * vh - moved;
      const projected = visible - velocity * 180;
      if (projected < snaps[0] * vh * 0.55) {
        onClose();
        return;
      }
      let best = 0;
      snaps.forEach((s, i) => {
        if (Math.abs(s * vh - projected) < Math.abs(snaps[best] * vh - projected)) best = i;
      });
      setSnap(best);
      return;
    }
    const size = panel.current ? (vertical ? panel.current.offsetHeight : panel.current.offsetWidth) : 300;
    if (moved > size * 0.3 || velocity > 0.6) onClose();
  };

  const onHandleKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setSnap((s) => Math.min(s + 1, snaps.length - 1));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (snap === 0) onClose();
      else setSnap((s) => s - 1);
    }
  };

  const snapPct = isBottom ? ((maxSnap - snaps[snap]) / maxSnap) * 100 : 0;
  const transform = vertical
    ? `translate3d(0, calc(${snapPct}% + ${offset}px), 0)`
    : `translate3d(${offset}px, 0, 0)`;

  const placement: Record<DrawerSide, string> = {
    bottom: "inset-x-0 bottom-0 mx-auto w-full max-w-2xl",
    top: "inset-x-0 top-0 mx-auto w-full max-w-2xl",
    left: "inset-y-0 left-0 w-[min(400px,88vw)]",
    right: "inset-y-0 right-0 w-[min(400px,88vw)]",
  };

  const handle = (
    <button
      type="button"
      data-drawer-handle
      onKeyDown={onHandleKey}
      onClick={() => {
        if (justDragged.current) {
          justDragged.current = false;
          return;
        }
        if (isBottom && snaps.length > 1) setSnap((s) => (s + 1) % snaps.length);
      }}
      aria-label={isBottom && snaps.length > 1 ? "Resize sheet. Use arrow up and down." : "Drag to close"}
      className={cn(
        "mx-auto flex cursor-grab touch-none items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing",
        vertical ? "h-6 w-16" : "h-16 w-6",
      )}
    >
      <span className={cn("rounded-full bg-muted-foreground/40", vertical ? "h-1.5 w-11" : "h-11 w-1.5")} />
    </button>
  );

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.25 }}
        onClick={onClose}
      />
      <motion.div
        className={cn("absolute", placement[side])}
        style={isBottom ? { height: `${maxSnap * 100}dvh` } : undefined}
        initial={reduce ? { opacity: 0 } : enterFrom[side]}
        animate={reduce ? { opacity: 1 } : { x: 0, y: 0 }}
        exit={reduce ? { opacity: 0 } : enterFrom[side]}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 }}
      >
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
          tabIndex={-1}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            transform,
            transition: dragging || reduce ? "none" : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={cn(
            "relative flex border-border bg-card text-card-foreground shadow-2xl outline-none select-none",
            vertical ? "flex-col" : "flex-row",
            side === "bottom" && "h-full rounded-t-3xl border-t",
            side === "top" && "max-h-[85dvh] flex-col-reverse rounded-b-3xl border-b",
            side === "left" && "h-full flex-row-reverse rounded-r-3xl border-r",
            side === "right" && "h-full rounded-l-3xl border-l",
            className,
          )}
        >
          <div className={cn("flex shrink-0 touch-none items-center justify-center", vertical ? "pt-2 pb-1" : "px-1")}>{handle}</div>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className={cn("flex touch-none items-start justify-between gap-4 px-5 sm:px-6", vertical ? "pt-1 pb-4" : "pt-6 pb-4")}>
              <div className="min-w-0">
                <h2 id={titleId} className="text-lg font-semibold tracking-tight">
                  {title}
                </h2>
                {description && (
                  <p id={descId} className="mt-1 text-sm text-muted-foreground">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <div data-drawer-body className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 select-text sm:px-6">{children}</div>
            {footer && <div data-drawer-body className="shrink-0 border-t border-border px-5 py-4 sm:px-6">{footer}</div>}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function DefaultContent() {
  const rows = [
    ["Order", "#48213"],
    ["Placed", "Dec 18, 9:42 AM"],
    ["Courier", "Swiftline Express"],
    ["Arriving", "Today, 2:00 to 4:00 PM"],
  ];
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-muted p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Out for delivery</span>
          <span className="text-muted-foreground">3 stops away</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-background">
          <div className="h-full w-3/4 rounded-full bg-primary" />
        </div>
      </div>
      <dl className="divide-y divide-border rounded-2xl border border-border">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Drag the handle up to see the full details, or flick down to dismiss. The courier will text you 10 minutes before
        arriving.
      </p>
    </div>
  );
}

/** A drawer that slides from any edge, with snap points and drag-to-dismiss for bottom sheets, a focus trap and Esc to close. */
export default function SnapPointSheetDrawer({
  open,
  defaultOpen = false,
  onOpenChange,
  side = "bottom",
  snapPoints = [0.5, 0.9],
  defaultSnap = 0,
  title = "Track your order",
  description = "Live status from the courier, updated every minute.",
  children,
  footer,
  triggerLabel = "Open drawer",
  className,
}: SnapPointSheetDrawerProps) {
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open ?? inner;
  const reduce = useReducedMotion() ?? false;
  const mounted = useMounted();

  const setOpen = useCallback(
    (v: boolean) => {
      if (open === undefined) setInner(v);
      onOpenChange?.(v);
    },
    [open, onOpenChange],
  );
  const close = useCallback(() => setOpen(false), [setOpen]);

  const snaps = side === "bottom" && snapPoints.length ? [...snapPoints].map((s) => Math.min(Math.max(s, 0.1), 1)).sort((a, b) => a - b) : [1];

  return (
    <>
      {triggerLabel !== null && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {triggerLabel}
        </button>
      )}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <DrawerPanel
                key="drawer"
                side={side}
                snaps={snaps}
                defaultSnap={defaultSnap}
                title={title}
                description={description}
                footer={footer}
                onClose={close}
                reduce={reduce}
                className={className}
              >
                {children ?? <DefaultContent />}
              </DrawerPanel>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
