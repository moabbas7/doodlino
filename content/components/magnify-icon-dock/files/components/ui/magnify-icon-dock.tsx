"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  Calendar,
  FolderOpen,
  Home,
  Mail,
  Music2,
  Search,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface DockItem {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Shows a small dot under the icon, like a running app. */
  active?: boolean;
  /** Optional badge count shown on the top right. */
  badge?: number;
  onSelect?: () => void;
}

export interface MagnifyIconDockProps {
  items?: DockItem[];
  /** Icon tile size at rest, in px. */
  baseSize?: number;
  /** Icon tile size right under the pointer, in px. */
  magnifiedSize?: number;
  /** How far (px) from the pointer neighbours still grow. */
  distance?: number;
  className?: string;
  "aria-label"?: string;
}

const DEFAULT_ITEMS: DockItem[] = [
  { id: "home", label: "Home", icon: Home, active: true },
  { id: "search", label: "Search", icon: Search },
  { id: "mail", label: "Mail", icon: Mail, badge: 3, active: true },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "files", label: "Files", icon: FolderOpen },
  { id: "music", label: "Music", icon: Music2, active: true },
  { id: "settings", label: "Settings", icon: Settings },
];

/** A floating dock of icon buttons that swell towards the pointer with springs, with labelled tooltips. */
export default function MagnifyIconDock({
  items = DEFAULT_ITEMS,
  baseSize = 40,
  magnifiedSize = 64,
  distance = 140,
  className,
  "aria-label": ariaLabel = "Application dock",
}: MagnifyIconDockProps) {
  const mouseX = useMotionValue(Infinity);
  const reduce = useReducedMotion() ?? false;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [focusIndex, setFocusIndex] = useState(0);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next = focusIndex;
    if (e.key === "ArrowRight") next = (focusIndex + 1) % items.length;
    else if (e.key === "ArrowLeft") next = (focusIndex - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else return;
    e.preventDefault();
    setFocusIndex(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="toolbar"
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      onKeyDown={onKeyDown}
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
        "mx-auto flex w-max max-w-full items-end gap-1.5 rounded-2xl border bg-card/80 px-2 pb-2.5 pt-2.5 sm:gap-2 sm:px-3 shadow-lg shadow-black/5 backdrop-blur-xl dark:shadow-black/30",
        className,
      )}
      style={{ height: baseSize + 22 }}
    >
      {items.map((item, i) => (
        <DockIcon
          key={item.id}
          item={item}
          mouseX={mouseX}
          baseSize={baseSize}
          magnifiedSize={reduce ? baseSize : magnifiedSize}
          distance={distance}
          tabIndex={i === focusIndex ? 0 : -1}
          onFocus={() => setFocusIndex(i)}
          buttonRef={(el) => {
            refs.current[i] = el;
          }}
        />
      ))}
    </div>
  );
}

function DockIcon({
  item,
  mouseX,
  baseSize,
  magnifiedSize,
  distance,
  tabIndex,
  onFocus,
  buttonRef,
}: {
  item: DockItem;
  mouseX: MotionValue<number>;
  baseSize: number;
  magnifiedSize: number;
  distance: number;
  tabIndex: number;
  onFocus: () => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState(false);
  const Icon = item.icon;

  const offset = useTransform(mouseX, (x) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !Number.isFinite(x)) return distance + 1;
    return x - (rect.left + window.scrollX) - rect.width / 2;
  });
  const target = useTransform(offset, [-distance, 0, distance], [baseSize, magnifiedSize, baseSize], { clamp: true });
  const size = useSpring(target, { mass: 0.1, stiffness: 170, damping: 14 });
  const iconSize = useTransform(size, (s) => s * 0.5);

  return (
    <motion.div ref={ref} style={{ width: size, height: size }} className="relative flex shrink-0 flex-col items-center">
      <AnimatePresence>
        {hint && (
          <motion.span
            role="tooltip"
            id={`dock-tip-${item.id}`}
            initial={{ opacity: 0, y: 4, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 2, x: "-50%" }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute -top-9 left-1/2 whitespace-nowrap rounded-md border bg-popover px-2 py-1 text-xs font-medium text-popover-foreground shadow-md"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      <button
        ref={buttonRef}
        type="button"
        tabIndex={tabIndex}
        aria-label={item.badge ? `${item.label}, ${item.badge} new` : item.label}
        aria-describedby={hint ? `dock-tip-${item.id}` : undefined}
        onClick={item.onSelect}
        onMouseEnter={() => setHint(true)}
        onMouseLeave={() => setHint(false)}
        onFocus={() => {
          onFocus();
          setHint(true);
        }}
        onBlur={() => setHint(false)}
        className="grid size-full place-items-center rounded-xl border bg-muted text-foreground shadow-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        <motion.span style={{ width: iconSize, height: iconSize }} className="grid place-items-center">
          <Icon className="size-full" strokeWidth={1.75} aria-hidden />
        </motion.span>
      </button>
      {item.badge ? (
        <span
          aria-hidden
          className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground ring-2 ring-card"
        >
          {item.badge}
        </span>
      ) : null}
      {item.active && <span aria-hidden className="absolute -bottom-2 size-1 rounded-full bg-foreground/70" />}
    </motion.div>
  );
}
