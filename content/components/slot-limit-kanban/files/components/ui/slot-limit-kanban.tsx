"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SlotColumn {
  id: string;
  title: string;
  /** How many cards fit. Every free place is drawn; a full column sends cards back. */
  limit?: number;
}
export interface SlotCard {
  id: string;
  column: string;
  title: string;
  note?: string;
  who?: { name: string; photo: string };
}
export interface SlotLimitKanbanProps {
  columns: SlotColumn[];
  defaultCards: SlotCard[];
  /** Name of the board for screen readers. */
  label: string;
  onChange?: (cards: SlotCard[]) => void;
  className?: string;
}

function Face({ card }: { card: SlotCard }) {
  return (
    <>
      <p className="pr-6 text-sm font-medium leading-snug">{card.title}</p>
      {(card.note || card.who) && (
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">{card.note}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {card.who && <img src={card.who.photo} alt={card.who.name} title={card.who.name} draggable={false} className="size-6 rounded-full object-cover" />}
        </div>
      )}
    </>
  );
}

/**
 * A board that knows how much fits. Limited columns show their free places, a card drops into one,
 * and a full column shakes its head and sends the card back. Drag, or use the arrow keys.
 */
export default function SlotLimitKanban({ columns, defaultCards, label, onChange, className }: SlotLimitKanbanProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const grab = useRef<{ id: string; px: number; py: number; left: number; top: number } | null>(null);
  const refocus = useRef<string | null>(null);
  const [cards, setCards] = useState(defaultCards);
  const [held, setHeld] = useState<{ id: string; width: number } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [no, setNo] = useState({ column: "", n: 0 });
  const [news, setNews] = useState("");
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useSpring(useTransform(useVelocity(x), [-1200, 1200], [-9, 9], { clamp: true }), { stiffness: 260, damping: 22 });

  const lane = (column: string, without?: string) => cards.filter((c) => c.column === column && c.id !== without);
  const full = (column: SlotColumn, card: string) => column.limit !== undefined && lane(column.id, card).length >= column.limit;
  const title = (column: string) => columns.find((c) => c.id === column)?.title ?? column;

  // A moved card is a new element in its new column, so the focus has to be carried along.
  useEffect(() => {
    if (!refocus.current) return;
    root.current?.querySelector<HTMLElement>(`[data-card="${refocus.current}"]`)?.focus();
    refocus.current = null;
  }, [cards]);

  const put = (card: SlotCard, column: string, index: number) => {
    const there = lane(column, card.id);
    const next = [...cards.filter((c) => c.id !== card.id && c.column !== column), ...there.slice(0, index), { ...card, column }, ...there.slice(index)];
    setCards(next);
    setNews(`${card.title}: ${title(column)}, place ${index + 1}`);
    onChange?.(next);
  };
  const refuse = (column: string) => {
    setNo({ column, n: no.n + 1 });
    setNews(`${title(column)} is full`);
  };

  const under = (e: PointerEvent) =>
    [...(root.current?.querySelectorAll<HTMLElement>("[data-column]") ?? [])].find((el) => {
      const r = el.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 40 && e.clientY <= r.bottom + 40;
    });

  const down = (e: PointerEvent<HTMLElement>, card: SlotCard) => {
    // On a touch screen only the grip drags, the rest of the card scrolls the page.
    if (e.button || held || (e.pointerType !== "mouse" && !(e.target as Element).closest("[data-grip]"))) return;
    const r = e.currentTarget.getBoundingClientRect();
    grab.current = { id: card.id, px: e.clientX, py: e.clientY, left: r.left, top: r.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const g = grab.current;
    const box = root.current?.getBoundingClientRect();
    if (!g || !box) return;
    const dx = e.clientX - g.px, dy = e.clientY - g.py;
    if (!held && Math.hypot(dx, dy) < 6) return;
    if (!held) setHeld({ id: g.id, width: e.currentTarget.offsetWidth });
    x.set(g.left - box.left + dx);
    y.set(g.top - box.top + dy);
    setOver(under(e)?.dataset.column ?? null);
  };
  const settle = () =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const box = root.current?.getBoundingClientRect();
        const to = held && root.current?.querySelector(`[data-card="${held.id}"]`)?.getBoundingClientRect();
        if (!box || !to) return setHeld(null);
        const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 34 };
        animate(x, to.left - box.left, spring);
        animate(y, to.top - box.top, { ...spring, onComplete: () => setHeld(null) });
      }),
    );
  const up = (e: PointerEvent<HTMLElement>, card: SlotCard) => {
    grab.current = null;
    if (!held) return;
    const el = e.type === "pointerup" ? under(e) : undefined;
    const column = columns.find((c) => c.id === el?.dataset.column);
    setOver(null);
    if (el && column) {
      if (full(column, card.id)) refuse(column.id);
      else {
        const above = [...el.querySelectorAll<HTMLElement>("[data-card]")].filter((o) => o.dataset.card !== card.id && o.getBoundingClientRect().top + o.offsetHeight / 2 < e.clientY);
        put(card, column.id, above.length);
      }
    }
    settle();
  };

  const key = (e: KeyboardEvent, card: SlotCard) => {
    const at = columns.findIndex((c) => c.id === card.column);
    const mine = lane(card.column).findIndex((c) => c.id === card.id);
    const side = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    const step = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!side && !step) return;
    e.preventDefault();
    refocus.current = card.id;
    if (step) return mine + step >= 0 && mine + step < lane(card.column).length ? put(card, card.column, mine + step) : undefined;
    const to = columns[at + side];
    if (!to) return;
    if (full(to, card.id)) return refuse(to.id);
    put(card, to.id, Math.min(mine, lane(to.id).length));
  };

  const flying = held && cards.find((c) => c.id === held.id);
  return (
    <div ref={root} role="group" aria-label={label} className={cn("relative w-full select-none", className)}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(var(--lanes),minmax(0,1fr))]" style={{ "--lanes": columns.length } as CSSProperties}>
        {columns.map((column) => {
          const mine = lane(column.id);
          const free = column.limit === undefined ? 0 : Math.max(0, column.limit - mine.length);
          const packed = column.limit !== undefined && !free;
          const blocked = over === column.id && held !== null && full(column, held.id);
          return (
            <motion.section
              key={column.id}
              aria-labelledby={`${id}-${column.id}`}
              data-column={column.id}
              animate={no.column === column.id && no.n && !reduce ? { x: no.n % 2 ? [0, -7, 6, -4, 2, 0] : [0, 7, -6, 4, -2, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
              className={cn("rounded-2xl bg-foreground/5 p-3 ring-2 ring-inset ring-transparent transition-shadow", over === column.id && (blocked ? "ring-[#e5484d]" : "ring-foreground/25"))}
            >
              <header className="flex items-baseline justify-between gap-3 px-1.5 pb-3 pt-1">
                <h3 id={`${id}-${column.id}`} className="font-semibold">
                  {column.title}
                </h3>
                <p className={cn("text-sm tabular-nums text-muted-foreground", packed && "font-medium text-[#b45309] dark:text-[#fbbf24]")}>{column.limit === undefined ? mine.length : packed ? "Full" : `${free} free`}</p>
              </header>
              <ul className="flex min-h-20 flex-col gap-2">
                {mine.map((card) => {
                  const away = held?.id === card.id;
                  return (
                    <motion.li key={card.id} layout={away || reduce ? false : "position"} transition={{ type: "spring", stiffness: 480, damping: 38 }}>
                      <div
                        data-card={card.id}
                        tabIndex={0}
                        role="button"
                        aria-roledescription="card, arrow keys move it"
                        onPointerDown={(e) => down(e, card)}
                        onPointerMove={move}
                        onPointerUp={(e) => up(e, card)}
                        onPointerCancel={(e) => up(e, card)}
                        onKeyDown={(e) => key(e, card)}
                        className={cn("relative cursor-grab rounded-xl bg-background p-3.5 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-card", away && "opacity-25 shadow-none")}
                      >
                        <Face card={card} />
                        <span data-grip="" aria-hidden="true" className="absolute right-0 top-0 grid size-10 touch-none place-items-center text-muted-foreground/60">
                          <GripVertical className="size-4" />
                        </span>
                      </div>
                    </motion.li>
                  );
                })}
                {Array.from({ length: free }, (_, i) => (
                  <li key={`free-${i}`} aria-hidden="true" className={cn("h-[70px] rounded-xl border-2 border-dashed border-foreground/12 transition-colors", over === column.id && i === 0 && "border-foreground/35 bg-background/60")} />
                ))}
              </ul>
            </motion.section>
          );
        })}
      </div>
      {flying && (
        <motion.div aria-hidden="true" style={{ x, y, rotate: reduce ? 0 : rotate, width: held.width }} className="pointer-events-none absolute left-0 top-0 z-20 cursor-grabbing rounded-xl bg-background p-3.5 shadow-2xl shadow-black/25 dark:bg-card dark:ring-1 dark:ring-white/10">
          <Face card={flying} />
        </motion.div>
      )}
      <p role="status" className="sr-only">
        {news}
      </p>
    </div>
  );
}
