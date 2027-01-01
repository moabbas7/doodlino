"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { CalendarDays, GripVertical, MessageSquare } from "lucide-react";
import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export type CardPriority = "low" | "medium" | "high";

export interface BoardCard {
  id: string;
  title: string;
  tag?: string;
  priority?: CardPriority;
  due?: string;
  comments?: number;
  assignee?: { name: string; avatar: string };
}

export interface BoardColumn {
  id: string;
  title: string;
  /** Tailwind background class for the column dot, e.g. "bg-sky-500". */
  accent?: string;
  cards: BoardCard[];
}

export interface SprintLaneBoardProps {
  title?: string;
  /** Initial columns. The board keeps its own state and reports changes through onChange. */
  columns?: BoardColumn[];
  onChange?: (columns: BoardColumn[]) => void;
  className?: string;
}

const DEFAULT_COLUMNS: BoardColumn[] = [
  {
    id: "backlog",
    title: "Backlog",
    accent: "bg-zinc-400",
    cards: [
      { id: "c1", title: "Audit onboarding email copy", tag: "Content", priority: "low", due: "Mar 14", comments: 2, assignee: { name: "Lena Brooks", avatar: "https://i.pravatar.cc/64?img=32" } },
      { id: "c2", title: "Add CSV export to invoices", tag: "Billing", priority: "medium", due: "Mar 18", assignee: { name: "Omar Haddad", avatar: "https://i.pravatar.cc/64?img=13" } },
    ],
  },
  {
    id: "progress",
    title: "In progress",
    accent: "bg-sky-500",
    cards: [
      { id: "c3", title: "Redesign pricing page hero", tag: "Design", priority: "high", due: "Mar 9", comments: 7, assignee: { name: "Mia Chen", avatar: "https://i.pravatar.cc/64?img=44" } },
      { id: "c4", title: "Rate limit the public API", tag: "Backend", priority: "high", due: "Mar 11", comments: 3, assignee: { name: "Omar Haddad", avatar: "https://i.pravatar.cc/64?img=13" } },
      { id: "c5", title: "Dark mode for settings", tag: "Frontend", priority: "medium", due: "Mar 12", assignee: { name: "Lena Brooks", avatar: "https://i.pravatar.cc/64?img=32" } },
    ],
  },
  {
    id: "review",
    title: "In review",
    accent: "bg-amber-500",
    cards: [
      { id: "c6", title: "Stripe webhook retries", tag: "Billing", priority: "medium", due: "Mar 8", comments: 5, assignee: { name: "Mia Chen", avatar: "https://i.pravatar.cc/64?img=44" } },
    ],
  },
  {
    id: "done",
    title: "Done",
    accent: "bg-emerald-500",
    cards: [
      { id: "c7", title: "Migrate auth to passkeys", tag: "Security", priority: "high", due: "Mar 4", comments: 12, assignee: { name: "Omar Haddad", avatar: "https://i.pravatar.cc/64?img=13" } },
      { id: "c8", title: "Ship changelog page", tag: "Content", priority: "low", due: "Mar 2", assignee: { name: "Lena Brooks", avatar: "https://i.pravatar.cc/64?img=32" } },
    ],
  },
];

const PRIORITY: Record<CardPriority, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  high: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
};

function moveCard(cols: BoardColumn[], cardId: string, toCol: string, toIndex: number): BoardColumn[] {
  let card: BoardCard | undefined;
  let fromCol = "";
  let fromIndex = -1;
  for (const c of cols) {
    const i = c.cards.findIndex((k) => k.id === cardId);
    if (i !== -1) {
      card = c.cards[i];
      fromCol = c.id;
      fromIndex = i;
    }
  }
  if (!card) return cols;
  let index = toIndex;
  if (fromCol === toCol && fromIndex < toIndex) index -= 1;
  const stripped = cols.map((c) => (c.id === fromCol ? { ...c, cards: c.cards.filter((k) => k.id !== cardId) } : c));
  return stripped.map((c) => {
    if (c.id !== toCol) return c;
    const cards = [...c.cards];
    cards.splice(Math.max(0, Math.min(cards.length, index)), 0, card!);
    return { ...c, cards };
  });
}

function locate(cols: BoardColumn[], cardId: string) {
  for (let ci = 0; ci < cols.length; ci++) {
    const i = cols[ci].cards.findIndex((k) => k.id === cardId);
    if (i !== -1) return { ci, i };
  }
  return null;
}

/** A sprint kanban with drag and drop, keyboard moves (Space to lift, arrows to move) and spring-animated cards. */
export default function SprintLaneBoard({
  title = "Sprint 24 · Growth squad",
  columns: initial = DEFAULT_COLUMNS,
  onChange,
  className,
}: SprintLaneBoardProps) {
  const reduce = useReducedMotion();
  const [cols, setCols] = useState(initial);
  const [dragId, setDragId] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ col: string; index: number } | null>(null);
  const [lifted, setLifted] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const liftStart = useRef<BoardColumn[] | null>(null);

  const commit = (next: BoardColumn[]) => {
    setCols(next);
    onChange?.(next);
  };

  const onCardDragOver = (e: DragEvent<HTMLDivElement>, colId: string, index: number) => {
    if (!dragId) return;
    e.preventDefault();
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    const at = e.clientY < r.top + r.height / 2 ? index : index + 1;
    if (!drop || drop.col !== colId || drop.index !== at) setDrop({ col: colId, index: at });
  };

  const onColumnDragOver = (e: DragEvent<HTMLElement>, col: BoardColumn) => {
    if (!dragId) return;
    e.preventDefault();
    if (!drop || drop.col !== col.id) setDrop({ col: col.id, index: col.cards.length });
  };

  const onDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    if (dragId && drop) {
      const colTitle = cols.find((c) => c.id === drop.col)?.title ?? "";
      commit(moveCard(cols, dragId, drop.col, drop.index));
      setAnnounce(`Moved to ${colTitle}`);
    }
    setDragId(null);
    setDrop(null);
  };

  const focusCard = (id: string) => requestAnimationFrame(() => cardRefs.current.get(id)?.focus());

  const onCardKey = (e: KeyboardEvent<HTMLDivElement>, card: BoardCard) => {
    const pos = locate(cols, card.id);
    if (!pos) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (lifted === card.id) {
        setLifted(null);
        liftStart.current = null;
        setAnnounce(`${card.title} dropped in ${cols[pos.ci].title}, position ${pos.i + 1}`);
      } else {
        setLifted(card.id);
        liftStart.current = cols;
        setAnnounce(`${card.title} lifted. Use arrow keys to move, Space to drop, Escape to cancel.`);
      }
      return;
    }
    if (e.key === "Escape" && lifted === card.id) {
      e.preventDefault();
      if (liftStart.current) commit(liftStart.current);
      liftStart.current = null;
      setLifted(null);
      setAnnounce("Move cancelled");
      focusCard(card.id);
      return;
    }
    const arrows = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
    if (!arrows.includes(e.key)) return;
    e.preventDefault();
    if (lifted === card.id) {
      let { ci, i } = pos;
      if (e.key === "ArrowUp") i = Math.max(0, i - 1);
      if (e.key === "ArrowDown") i = Math.min(cols[ci].cards.length - 1, i + 1);
      if (e.key === "ArrowLeft") ci = Math.max(0, ci - 1);
      if (e.key === "ArrowRight") ci = Math.min(cols.length - 1, ci + 1);
      if (ci !== pos.ci) i = Math.min(i, cols[ci].cards.length);
      else if (i > pos.i) i += 1;
      if (ci === pos.ci && i === pos.i) return;
      commit(moveCard(cols, card.id, cols[ci].id, i));
      setAnnounce(`${cols[ci].title}, position ${Math.min(i, cols[ci].cards.length) + 1}`);
      focusCard(card.id);
    } else {
      let { ci, i } = pos;
      if (e.key === "ArrowUp") i -= 1;
      if (e.key === "ArrowDown") i += 1;
      if (e.key === "ArrowLeft") ci -= 1;
      if (e.key === "ArrowRight") ci += 1;
      const col = cols[ci];
      if (!col || !col.cards.length) return;
      const target = col.cards[Math.max(0, Math.min(col.cards.length - 1, i))];
      cardRefs.current.get(target.id)?.focus();
    }
  };

  const total = cols.reduce((n, c) => n + c.cards.length, 0);
  const done = cols[cols.length - 1]?.cards.length ?? 0;

  return (
    <div className={cn("w-full text-foreground", className)}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Drag cards, or focus one and press Space to move it with the arrow keys.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {done}/{total} done
          </span>
          <span className="h-1.5 w-28 overflow-hidden rounded-full bg-muted">
            <motion.span
              className="block h-full rounded-full bg-emerald-500"
              animate={{ width: `${total ? (done / total) * 100 : 0}%` }}
              transition={{ duration: reduce ? 0 : 0.5 }}
            />
          </span>
        </div>
      </div>

      <p className="sr-only" aria-live="assertive">
        {announce}
      </p>

      <LayoutGroup>
        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 xl:grid-cols-4">
          {cols.map((col) => (
            <section
              key={col.id}
              aria-label={`${col.title}, ${col.cards.length} cards`}
              onDragOver={(e) => onColumnDragOver(e, col)}
              onDrop={onDrop}
              className={cn(
                "flex w-[78vw] max-w-[300px] shrink-0 snap-start flex-col rounded-2xl border border-border bg-muted/40 p-3 transition-colors md:w-auto md:max-w-none",
                drop?.col === col.id && "border-primary/50 bg-primary/5",
              )}
            >
              <header className="mb-3 flex items-center gap-2 px-1">
                <span className={cn("size-2 rounded-full", col.accent ?? "bg-primary")} aria-hidden />
                <h3 className="text-sm font-medium">{col.title}</h3>
                <span className="ml-auto rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                  {col.cards.length}
                </span>
              </header>

              <div role="list" className="flex min-h-24 flex-1 flex-col gap-2">
                <AnimatePresence initial={false}>
                  {col.cards.map((card, index) => {
                    const isLifted = lifted === card.id;
                    return (
                      <motion.div
                        key={card.id}
                        layout={!reduce}
                        layoutId={reduce ? undefined : card.id}
                        role="listitem"
                        initial={false}
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                        className="relative"
                      >
                        {drop?.col === col.id && drop.index === index && dragId !== card.id && (
                          <span aria-hidden className="absolute -top-1.5 right-1 left-1 h-0.5 rounded-full bg-primary" />
                        )}
                        <div
                          ref={(el) => {
                            if (el) cardRefs.current.set(card.id, el);
                            else cardRefs.current.delete(card.id);
                          }}
                          tabIndex={0}
                          draggable
                          aria-roledescription="Draggable card"
                          aria-pressed={isLifted}
                          aria-label={`${card.title}${card.priority ? `, ${card.priority} priority` : ""}${card.due ? `, due ${card.due}` : ""}`}
                          onDragStart={(e) => {
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData("text/plain", card.id);
                            setDragId(card.id);
                          }}
                          onDragEnd={() => {
                            setDragId(null);
                            setDrop(null);
                          }}
                          onDragOver={(e) => onCardDragOver(e, col.id, index)}
                          onKeyDown={(e) => onCardKey(e, card)}
                          onBlur={() => {
                            if (lifted !== card.id) return;
                            // The card remounts when it changes column, so only drop if focus truly left it.
                            requestAnimationFrame(() => {
                              const el = cardRefs.current.get(card.id);
                              if (el && document.activeElement === el) return;
                              setLifted((cur) => (cur === card.id ? null : cur));
                              liftStart.current = null;
                            });
                          }}
                          className={cn(
                            "group cursor-grab rounded-xl border border-border bg-card p-3 text-card-foreground shadow-sm transition-[box-shadow,opacity,transform] outline-none select-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing",
                            dragId === card.id && "opacity-40",
                            isLifted && "scale-[1.02] shadow-lg ring-2 ring-primary",
                          )}
                        >
                          <div className="flex items-start gap-2">
                            <p className="flex-1 text-sm leading-snug font-medium">{card.title}</p>
                            <GripVertical
                              className="mt-0.5 size-4 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-muted-foreground"
                              aria-hidden
                            />
                          </div>
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            {card.tag && (
                              <span className="rounded-md border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground">
                                {card.tag}
                              </span>
                            )}
                            {card.priority && (
                              <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium capitalize", PRIORITY[card.priority])}>
                                {card.priority}
                              </span>
                            )}
                          </div>
                          <div className="mt-3 flex items-center gap-3 text-[11px] text-muted-foreground">
                            {card.due && (
                              <span className="flex items-center gap-1">
                                <CalendarDays className="size-3.5" aria-hidden />
                                {card.due}
                              </span>
                            )}
                            {card.comments ? (
                              <span className="flex items-center gap-1">
                                <MessageSquare className="size-3.5" aria-hidden />
                                {card.comments}
                              </span>
                            ) : null}
                            {card.assignee && (
                              <img
                                src={card.assignee.avatar}
                                alt={card.assignee.name}
                                width={24}
                                height={24}
                                className="ml-auto size-6 rounded-full border-2 border-card object-cover"
                                draggable={false}
                              />
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {drop?.col === col.id && drop.index === col.cards.length && (
                  <span aria-hidden className="mx-1 h-0.5 rounded-full bg-primary" />
                )}
                {col.cards.length === 0 && (
                  <div className="grid flex-1 place-items-center rounded-xl border border-dashed border-border p-4 text-xs text-muted-foreground">
                    Drop cards here
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}
