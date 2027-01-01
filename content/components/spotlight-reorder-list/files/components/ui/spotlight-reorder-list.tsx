"use client";

import {
  AnimatePresence,
  motion,
  Reorder,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ArrowUpRight, GripVertical } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface SpotlightItem {
  id: string;
  title: string;
  client: string;
  discipline: string;
  year: string;
  image: string;
}

export interface SpotlightReorderListProps {
  heading?: string;
  eyebrow?: string;
  items?: SpotlightItem[];
  /** Called with the new order after every drag or keyboard move. */
  onReorder?: (items: SpotlightItem[]) => void;
  /** Called when a row's open button is pressed. */
  onOpen?: (item: SpotlightItem) => void;
  className?: string;
}

const DEFAULT_ITEMS: SpotlightItem[] = [
  { id: "halcyon", title: "Halcyon Rebrand", client: "Halcyon Audio", discipline: "Identity", year: "2025", image: "https://picsum.photos/seed/halcyon/640/440" },
  { id: "tidewater", title: "Tidewater Field Guide", client: "Tidewater Trust", discipline: "Editorial", year: "2025", image: "https://picsum.photos/seed/tidewater/640/440" },
  { id: "northbound", title: "Northbound Checkout", client: "Northbound Supply", discipline: "Product", year: "2024", image: "https://picsum.photos/seed/northbound/640/440" },
  { id: "lumen", title: "Lumen Night Market", client: "City of Ostra", discipline: "Campaign", year: "2024", image: "https://picsum.photos/seed/lumenmarket/640/440" },
  { id: "verdant", title: "Verdant Packaging", client: "Verdant Teas", discipline: "Packaging", year: "2023", image: "https://picsum.photos/seed/verdanttea/640/440" },
];

function Row({
  item,
  index,
  total,
  active,
  dimmed,
  grabbed,
  onHover,
  onGrabToggle,
  onMove,
  onCancel,
  onOpen,
}: {
  item: SpotlightItem;
  index: number;
  total: number;
  active: boolean;
  dimmed: boolean;
  grabbed: boolean;
  onHover: (id: string | null) => void;
  onGrabToggle: () => void;
  onMove: (dir: -1 | 1) => void;
  onCancel: () => void;
  onOpen?: (item: SpotlightItem) => void;
}) {
  const controls = useDragControls();

  const handleKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onGrabToggle();
    } else if (grabbed && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      onMove(e.key === "ArrowUp" ? -1 : 1);
    } else if (grabbed && e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      onPointerEnter={() => onHover(item.id)}
      onFocus={() => onHover(item.id)}
      className={cn(
        "group relative flex items-center gap-3 border-b border-border bg-background py-4 transition-opacity duration-300 sm:gap-5 sm:py-6",
        dimmed && "opacity-35",
        grabbed && "z-10 rounded-xl ring-2 ring-ring",
      )}
      whileDrag={{ scale: 1.015, boxShadow: "0 18px 40px -20px rgba(0,0,0,0.35)" }}
    >
      <button
        type="button"
        aria-label={`Reorder ${item.title}, position ${index + 1} of ${total}`}
        aria-pressed={grabbed}
        onPointerDown={(e: PointerEvent<HTMLButtonElement>) => controls.start(e)}
        onKeyDown={handleKey}
        className="flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
      >
        <GripVertical className="size-4" aria-hidden />
      </button>

      <span className="hidden w-8 shrink-0 font-mono text-xs text-muted-foreground tabular-nums sm:block">
        {String(index + 1).padStart(2, "0")}
      </span>

      <img
        src={item.image}
        alt=""
        width={64}
        height={44}
        className="h-11 w-16 shrink-0 rounded-md object-cover md:hidden"
      />

      <div className="min-w-0 flex-1">
        <h3
          className={cn(
            "truncate text-lg font-semibold tracking-tight transition-transform duration-300 sm:text-2xl md:text-3xl",
            active && "md:translate-x-2",
          )}
        >
          {item.title}
        </h3>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">{item.client}</p>
      </div>

      <span className="hidden shrink-0 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground lg:inline-block">
        {item.discipline}
      </span>
      <span className="hidden w-12 shrink-0 text-right font-mono text-sm text-muted-foreground tabular-nums sm:block">
        {item.year}
      </span>

      <button
        type="button"
        aria-label={`Open ${item.title}`}
        onClick={() => onOpen?.(item)}
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full border border-border transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active ? "bg-foreground text-background" : "bg-transparent text-foreground",
        )}
      >
        <ArrowUpRight className={cn("size-4 transition-transform duration-300", active && "rotate-45")} aria-hidden />
      </button>
    </Reorder.Item>
  );
}

export default function SpotlightReorderList({
  heading = "Selected work",
  eyebrow = "Portfolio · 2023 to 2025",
  items: initial = DEFAULT_ITEMS,
  onReorder,
  onOpen,
  className,
}: SpotlightReorderListProps) {
  const [items, setItems] = useState(initial);
  const [hovered, setHovered] = useState<string | null>(null);
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<SpotlightItem[] | null>(null);
  const [announce, setAnnounce] = useState("");
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const headingId = useId();

  const rawY = useMotionValue(0);
  const rawX = useMotionValue(0);
  const y = useSpring(rawY, { stiffness: 260, damping: 28 });
  const x = useSpring(rawX, { stiffness: 260, damping: 28 });

  const commit = (next: SpotlightItem[]) => {
    setItems(next);
    onReorder?.(next);
  };

  const move = (id: string, dir: -1 | 1) => {
    const from = items.findIndex((i) => i.id === id);
    const to = from + dir;
    if (from < 0 || to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    commit(next);
    setAnnounce(`${moved.title} moved to position ${to + 1} of ${next.length}.`);
  };

  const toggleGrab = (item: SpotlightItem) => {
    if (grabbed === item.id) {
      setGrabbed(null);
      setSnapshot(null);
      setAnnounce(`${item.title} dropped at position ${items.findIndex((i) => i.id === item.id) + 1}.`);
    } else {
      setGrabbed(item.id);
      setSnapshot(items);
      setAnnounce(`${item.title} grabbed. Use the arrow keys to move, Space to drop, Escape to cancel.`);
    }
  };

  const cancel = () => {
    if (snapshot) commit(snapshot);
    setGrabbed(null);
    setSnapshot(null);
    setAnnounce("Reorder cancelled.");
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = listRef.current?.getBoundingClientRect();
    if (!rect) return;
    rawY.set(e.clientY - rect.top - 110);
    rawX.set((e.clientX - rect.left - rect.width / 2) * 0.08);
  };

  const active = items.find((i) => i.id === hovered) ?? null;

  return (
    <section
      aria-labelledby={headingId}
      className={cn("mx-auto w-full max-w-5xl bg-background px-4 py-14 text-foreground sm:px-6 sm:py-16", className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-6">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">{eyebrow}</p>
          <h2 id={headingId} className="mt-2 text-[clamp(2rem,5vw,3.25rem)] leading-none font-semibold tracking-tight">
            {heading}
          </h2>
        </div>
        <p className="max-w-xs text-sm text-muted-foreground">
          Drag the handle to reorder, or focus it and press Space, then the arrow keys.
        </p>
      </div>

      <div
        ref={listRef}
        className="relative"
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHovered(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(null);
        }}
      >
        <Reorder.Group axis="y" values={items} onReorder={commit} className="relative">
          {items.map((item, i) => (
            <Row
              key={item.id}
              item={item}
              index={i}
              total={items.length}
              active={hovered === item.id}
              dimmed={hovered !== null && hovered !== item.id}
              grabbed={grabbed === item.id}
              onHover={setHovered}
              onGrabToggle={() => toggleGrab(item)}
              onMove={(dir) => move(item.id, dir)}
              onCancel={cancel}
              onOpen={onOpen}
            />
          ))}
        </Reorder.Group>

        <motion.div
          aria-hidden
          style={reduce ? { top: 0 } : { y, x }}
          className="pointer-events-none absolute top-0 right-24 z-20 hidden w-64 md:block lg:right-40"
        >
          <AnimatePresence mode="popLayout">
            {active && (
              <motion.div
                key={active.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, rotate: 3 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
              >
                <img src={active.image} alt="" width={256} height={176} className="h-44 w-64 object-cover" />
                <div className="flex items-center justify-between px-3 py-2 text-xs">
                  <span className="font-medium text-card-foreground">{active.discipline}</span>
                  <span className="text-muted-foreground">{active.year}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <p aria-live="assertive" className="sr-only">
        {announce}
      </p>
    </section>
  );
}
