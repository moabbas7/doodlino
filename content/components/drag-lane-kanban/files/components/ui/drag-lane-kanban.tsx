"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export interface KanbanCard {
  id: string;
  title: string;
  tag?: string;
  assignee?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
}

export interface DragLaneKanbanProps {
  columns: KanbanColumn[];
  onChange?: (columns: KanbanColumn[]) => void;
  className?: string;
}

type Drag = { card: KanbanCard; from: string; x: number; y: number; dx: number; dy: number; w: number };

function moveCard(cols: KanbanColumn[], cardId: string, toCol: string, toIndex: number): KanbanColumn[] {
  let card: KanbanCard | undefined;
  const without = cols.map((c) => {
    const i = c.cards.findIndex((k) => k.id === cardId);
    if (i === -1) return c;
    card = c.cards[i];
    return { ...c, cards: c.cards.filter((k) => k.id !== cardId) };
  });
  if (!card) return cols;
  return without.map((c) => (c.id === toCol ? { ...c, cards: [...c.cards.slice(0, toIndex), card!, ...c.cards.slice(toIndex)] } : c));
}

/**
 * A kanban board with pointer drag and drop between and within columns, plus a full keyboard
 * path: focus a card, press Space to pick it up, arrows to move it, Space to drop, Escape to cancel.
 * Every move is announced and reported through onChange.
 */
export default function DragLaneKanban({ columns: initial, onChange, className }: DragLaneKanbanProps) {
  const [cols, setCols] = useState(initial);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [target, setTarget] = useState<{ col: string; index: number } | null>(null);
  const [held, setHeld] = useState<{ id: string; snapshot: KanbanColumn[] } | null>(null);
  const [say, setSay] = useState("");
  const board = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const commit = (next: KanbanColumn[]) => {
    setCols(next);
    onChange?.(next);
  };
  const where = (id: string) => {
    const ci = cols.findIndex((c) => c.cards.some((k) => k.id === id));
    return { ci, ki: cols[ci]?.cards.findIndex((k) => k.id === id) ?? -1 };
  };

  // Which column and slot the pointer is over.
  const hit = (x: number, y: number) => {
    const lanes = board.current?.querySelectorAll<HTMLElement>("[data-lane]") ?? [];
    for (const lane of lanes) {
      const r = lane.getBoundingClientRect();
      if (x < r.left || x > r.right) continue;
      const cards = [...lane.querySelectorAll<HTMLElement>("[data-card]")].filter((el) => el.dataset.card !== drag?.card.id);
      let index = cards.length;
      for (let i = 0; i < cards.length; i++) {
        const cr = cards[i]!.getBoundingClientRect();
        if (y < cr.top + cr.height / 2) { index = i; break; }
      }
      return { col: lane.dataset.lane!, index };
    }
    return null;
  };

  const down = (e: PointerEvent<HTMLElement>, card: KanbanCard, from: string) => {
    if (e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ card, from, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width });
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    setDrag({ ...drag, x: e.clientX, y: e.clientY });
    setTarget(hit(e.clientX, e.clientY));
  };
  const up = () => {
    if (drag && target) {
      commit(moveCard(cols, drag.card.id, target.col, target.index));
      setSay(`${drag.card.title} moved to ${cols.find((c) => c.id === target.col)?.title}.`);
    }
    setDrag(null);
    setTarget(null);
  };

  const key = (e: KeyboardEvent, card: KanbanCard) => {
    const { ci, ki } = where(card.id);
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (held) {
        setHeld(null);
        onChange?.(cols);
        setSay(`${card.title} dropped in ${cols[ci]?.title}, position ${ki + 1}.`);
      } else {
        setHeld({ id: card.id, snapshot: cols });
        setSay(`${card.title} picked up. Use arrow keys to move, Space to drop, Escape to cancel.`);
      }
      return;
    }
    if (!held || held.id !== card.id) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setCols(held.snapshot);
      setHeld(null);
      setSay("Move cancelled.");
      return;
    }
    let to: { col: number; idx: number } | null = null;
    if (e.key === "ArrowUp" && ki > 0) to = { col: ci, idx: ki - 1 };
    if (e.key === "ArrowDown" && ki < cols[ci]!.cards.length - 1) to = { col: ci, idx: ki + 1 };
    if (e.key === "ArrowLeft" && ci > 0) to = { col: ci - 1, idx: Math.min(ki, cols[ci - 1]!.cards.length) };
    if (e.key === "ArrowRight" && ci < cols.length - 1) to = { col: ci + 1, idx: Math.min(ki, cols[ci + 1]!.cards.length) };
    if (!to) return;
    e.preventDefault();
    const next = moveCard(cols, card.id, cols[to.col]!.id, to.idx);
    setCols(next);
    setSay(`${cols[to.col]!.title}, position ${to.idx + 1}.`);
    requestAnimationFrame(() => board.current?.querySelector<HTMLElement>(`[data-card="${card.id}"]`)?.focus());
  };

  return (
    <div className={cn("w-full", className)}>
      <p className="sr-only" aria-live="assertive">{say}</p>
      <div ref={board} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { setDrag(null); setTarget(null); }} className="flex gap-4 overflow-x-auto pb-2">
        {cols.map((col) => (
          <section key={col.id} data-lane={col.id} aria-label={col.title} className={cn("flex w-72 flex-none flex-col rounded-2xl border bg-muted/40 p-2 transition-colors", target?.col === col.id && "border-foreground/30 bg-muted")}>
            <header className="flex items-center justify-between px-2 py-1.5">
              <h3 className="text-sm font-semibold">{col.title}</h3>
              <span className="rounded-full bg-background px-2 text-xs tabular-nums text-muted-foreground">{col.cards.length}</span>
            </header>
            <ul className="flex min-h-24 flex-col gap-2 p-1">
              {col.cards.map((card, i) => {
                const lifted = drag?.card.id === card.id;
                const isHeld = held?.id === card.id;
                return (
                  <motion.li key={card.id} layout={!reduce && !lifted} transition={{ type: "spring", stiffness: 500, damping: 40 }}>
                    {target?.col === col.id && target.index === i && drag && <div className="mb-2 h-1 rounded-full bg-foreground/40" />}
                    <div
                      data-card={card.id}
                      tabIndex={0}
                      role="button"
                      aria-roledescription="Draggable card"
                      aria-pressed={isHeld}
                      aria-label={`${card.title}${card.tag ? `, ${card.tag}` : ""}. Press Space to move.`}
                      onPointerDown={(e) => down(e, card, col.id)}
                      onKeyDown={(e) => key(e, card)}
                      className={cn("group relative cursor-grab touch-none select-none rounded-xl border bg-card p-3 shadow-sm outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing", lifted && "opacity-30", isHeld && "ring-2 ring-foreground shadow-lg")}
                    >
                      <GripVertical className="absolute right-2 top-3 size-4 text-muted-foreground/50 group-hover:text-muted-foreground" aria-hidden="true" />
                      <p className="pr-5 text-sm font-medium">{card.title}</p>
                      {(card.tag || card.assignee) && (
                        <div className="mt-2 flex items-center justify-between gap-2">
                          {card.tag && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{card.tag}</span>}
                          {card.assignee && <span className="ml-auto grid size-6 place-items-center rounded-full bg-foreground text-[10px] font-semibold text-background" title={card.assignee}>{card.assignee.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>}
                        </div>
                      )}
                    </div>
                  </motion.li>
                );
              })}
              {target?.col === col.id && target.index === col.cards.filter((c) => c.id !== drag?.card.id).length && drag && <li className="h-1 rounded-full bg-foreground/40" aria-hidden="true" />}
            </ul>
          </section>
        ))}
      </div>
      {drag && (
        <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-50 rotate-2 rounded-xl border bg-card p-3 shadow-2xl" style={{ width: drag.w, transform: `translate(${drag.x - drag.dx}px, ${drag.y - drag.dy}px) rotate(2deg)` }}>
          <p className="text-sm font-medium">{drag.card.title}</p>
        </div>
      )}
    </div>
  );
}
