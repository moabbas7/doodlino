"use client";

import { Reorder, useDragControls, useReducedMotion } from "motion/react";
import { GripVertical, RotateCcw } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StaggerListItem {
  id: string;
  title: string;
  description?: string;
  /** Short label on the right, e.g. a status or estimate. */
  meta?: string;
  /** Avatar image URL. */
  avatar?: string;
  /** Optional leading icon, used when there is no avatar. */
  icon?: ReactNode;
}

export interface SortableStaggerListProps {
  items?: StaggerListItem[];
  title?: string;
  subtitle?: string;
  /** Delay between each item's entrance, in seconds. */
  stagger?: number;
  /** Show the replay button that runs the entrance again. */
  showReplay?: boolean;
  onReorder?: (items: StaggerListItem[]) => void;
  className?: string;
}

const DEFAULT_ITEMS: StaggerListItem[] = [
  { id: "a", title: "Fix checkout timeout on slow 3G", description: "Payments retry twice, then fail silently", meta: "P0", avatar: "https://i.pravatar.cc/80?img=12" },
  { id: "b", title: "Ship dark mode for the dashboard", description: "Tokens are in, charts still need a pass", meta: "P1", avatar: "https://i.pravatar.cc/80?img=32" },
  { id: "c", title: "Migrate image CDN to AVIF", description: "Saves about 38% on the product grid", meta: "P1", avatar: "https://i.pravatar.cc/80?img=5" },
  { id: "d", title: "Onboarding email sequence v2", description: "Three emails over the first week", meta: "P2", avatar: "https://i.pravatar.cc/80?img=47" },
  { id: "e", title: "Audit keyboard focus in settings", description: "Two dialogs trap focus incorrectly", meta: "P2", avatar: "https://i.pravatar.cc/80?img=15" },
];

function move<T>(list: T[], from: number, to: number) {
  const next = list.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
}

interface RowProps {
  item: StaggerListItem;
  index: number;
  total: number;
  delay: number;
  reduce: boolean;
  grabbed: boolean;
  onHandleKey: (e: KeyboardEvent<HTMLButtonElement>, index: number) => void;
  onDragEnd: () => void;
  helpId: string;
}

function Row({ item, index, total, delay, reduce, grabbed, onHandleKey, onDragEnd, helpId }: RowProps) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      initial={reduce ? false : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        reduce
          ? { duration: 0 }
          : {
              opacity: { delay, duration: 0.3 },
              y: { delay, type: "spring", stiffness: 380, damping: 30 },
              scale: { delay, type: "spring", stiffness: 380, damping: 30 },
              layout: { type: "spring", stiffness: 500, damping: 40 },
            }
      }
      whileDrag={{ scale: 1.02, boxShadow: "0 12px 30px -12px rgb(0 0 0 / 0.35)" }}
      className={cn(
        "relative flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-card-foreground shadow-sm select-none sm:gap-4 sm:p-4",
        grabbed && "border-primary ring-2 ring-primary/30",
      )}
    >
      <button
        type="button"
        aria-label={`Reorder ${item.title}, position ${index + 1} of ${total}`}
        aria-pressed={grabbed}
        aria-describedby={helpId}
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={(e) => onHandleKey(e, index)}
        className={cn(
          "inline-flex h-9 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing",
          grabbed && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
        )}
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      {item.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.avatar} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full object-cover ring-2 ring-background" draggable={false} />
      ) : item.icon ? (
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">{item.icon}</span>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.title}</p>
        {item.description && <p className="truncate text-xs text-muted-foreground sm:text-sm">{item.description}</p>}
      </div>
      {item.meta && (
        <span className="shrink-0 rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">{item.meta}</span>
      )}
      <span className="hidden w-6 shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:block">{index + 1}</span>
    </Reorder.Item>
  );
}

/** A list whose rows enter one after another and can be reordered by drag or keyboard. */
export default function SortableStaggerList({
  items = DEFAULT_ITEMS,
  title = "Sprint priorities",
  subtitle = "Drag the handles, or focus one and use Space plus the arrow keys.",
  stagger = 0.08,
  showReplay = true,
  onReorder,
  className,
}: SortableStaggerListProps) {
  const [order, setOrder] = useState(items);
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const [announce, setAnnounce] = useState("");
  const snapshot = useRef<StaggerListItem[]>(items);
  const latest = useRef(order);
  const reduce = useReducedMotion() ?? false;
  const helpId = useId();

  const commit = (next: StaggerListItem[]) => {
    latest.current = next;
    setOrder(next);
  };

  const onHandleKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const item = order[index];
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbed === item.id) {
        setGrabbed(null);
        setAnnounce(`${item.title} dropped at position ${index + 1} of ${order.length}.`);
        onReorder?.(order);
      } else {
        snapshot.current = order;
        setGrabbed(item.id);
        setAnnounce(`${item.title} grabbed. Use arrow keys to move, Space to drop, Escape to cancel.`);
      }
      return;
    }
    if (grabbed !== item.id) return;
    if (e.key === "Escape") {
      e.preventDefault();
      commit(snapshot.current);
      setGrabbed(null);
      setAnnounce(`Move cancelled. ${item.title} returned to its place.`);
      return;
    }
    let to = index;
    if (e.key === "ArrowUp") to = Math.max(0, index - 1);
    else if (e.key === "ArrowDown") to = Math.min(order.length - 1, index + 1);
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = order.length - 1;
    else return;
    e.preventDefault();
    if (to === index) return;
    commit(move(order, index, to));
    setAnnounce(`${item.title} moved to position ${to + 1} of ${order.length}.`);
  };

  return (
    <section className={cn("mx-auto w-full max-w-xl", className)} aria-label={title}>
      <header className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-foreground">{title}</h3>
          {subtitle && <p id={helpId} className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {showReplay && (
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Replay
          </button>
        )}
      </header>
      <Reorder.Group key={run} axis="y" values={order} onReorder={commit} className="flex flex-col gap-2.5">
        {order.map((item, i) => (
          <Row
            key={item.id}
            item={item}
            index={i}
            total={order.length}
            delay={i * stagger}
            reduce={reduce}
            grabbed={grabbed === item.id}
            onHandleKey={onHandleKey}
            onDragEnd={() => onReorder?.(latest.current)}
            helpId={helpId}
          />
        ))}
      </Reorder.Group>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </section>
  );
}
