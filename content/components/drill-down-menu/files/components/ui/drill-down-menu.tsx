"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DrillItem {
  label: string;
  icon?: LucideIcon;
  /** Quiet text on the right: the present value, or a shortcut. */
  hint?: string;
  /** Draws a tick, for lists where one entry is chosen. */
  checked?: boolean;
  danger?: boolean;
  /** A list of its own, which slides in over this one. */
  children?: DrillItem[];
  onSelect?: () => void;
}

export interface DrillDownMenuProps {
  /** What the button shows. */
  trigger: ReactNode;
  /** Name of the menu for screen readers. */
  label: string;
  items: DrillItem[];
  align?: "left" | "right";
  className?: string;
}

const ROW = 40;
const HEAD = 45;

/**
 * A menu whose submenus slide in inside the same panel, so it works on a phone as well as with a
 * mouse. The panel grows and shrinks to fit each level. Arrow right goes in, arrow left comes back.
 */
export default function DrillDownMenu({ trigger, label, items, align = "left", className }: DrillDownMenuProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  /** Which row gets the focus once the level is there. */
  const want = useRef(0);
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState<number[]>([]);
  const [way, setWay] = useState(1);

  const depth = path.length;
  const list = path.reduce((l, i) => l[i].children ?? [], items);
  const title = depth ? path.slice(0, -1).reduce((l, i) => l[i].children ?? [], items)[path[depth - 1]].label : "";

  useEffect(() => {
    if (!open) return;
    root.current?.querySelectorAll<HTMLElement>(`[data-depth="${depth}"] [role^=menuitem]`)[want.current]?.focus({ preventScroll: true });
  }, [open, depth]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const show = () => {
    want.current = 0;
    setPath([]);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const enter = (i: number) => {
    want.current = 1;
    setWay(1);
    setPath([...path, i]);
  };
  const back = () => {
    // The first row of an inner level is "back", so the entries there start at 1.
    want.current = path[depth - 1] + (depth > 1 ? 1 : 0);
    setWay(-1);
    setPath(path.slice(0, -1));
  };
  const choose = (i: number) => {
    if (list[i].children) return enter(i);
    list[i].onSelect?.();
    close();
  };

  const onKey = (e: KeyboardEvent) => {
    const rows = [...(root.current?.querySelectorAll<HTMLElement>(`[data-depth="${depth}"] [role^=menuitem]`) ?? [])];
    const now = rows.indexOf(document.activeElement as HTMLElement);
    const entry = now - (depth ? 1 : 0);
    const step = { ArrowDown: (now + 1) % rows.length, ArrowUp: (now - 1 + rows.length) % rows.length, Home: 0, End: rows.length - 1 }[e.key];
    if (step !== undefined) rows[step]?.focus();
    else if (e.key === "ArrowRight" && list[entry]?.children) enter(entry);
    else if (e.key === "ArrowLeft" && depth) back();
    else if (e.key === "Escape") (depth ? back : close)();
    else if (e.key === "Tab") return setOpen(false);
    else if (e.key.length === 1 && e.key !== " ") rows.find((r, i) => i > now && r.textContent?.toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
    else return;
    e.preventDefault();
  };

  const slide = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 40 };
  const row = "flex h-10 w-full items-center gap-3 rounded-lg px-2.5 text-left text-sm outline-none focus:bg-accent";

  return (
    <div ref={root} className={cn("relative inline-block", open && "z-30", className)}>
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key !== "ArrowDown" || open) return;
          e.preventDefault();
          show();
        }}
        className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {trigger}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={title || label}
            onKeyDown={onKey}
            initial={reduce ? false : { opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0, height: list.length * ROW + (depth ? HEAD : 0) + 14 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ ...slide, opacity: { duration: 0.12 } }}
            className={cn("absolute top-full mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl shadow-black/15", align === "left" ? "left-0 origin-top-left" : "right-0 origin-top-right")}
          >
            <AnimatePresence initial={false} custom={way}>
              <motion.div
                key={path.join("-")}
                data-depth={depth}
                custom={way}
                variants={{ from: (w: number) => ({ x: `${w * 100}%` }), here: { x: 0 }, gone: (w: number) => ({ x: `${w * -100}%` }) }}
                initial="from"
                animate="here"
                exit="gone"
                transition={slide}
                className="absolute inset-x-0 top-0 p-1.5"
              >
                {depth > 0 && (
                  <div className="mb-1 border-b pb-1">
                    <button type="button" role="menuitem" tabIndex={-1} aria-label={`Back from ${title}`} onPointerMove={(e) => e.currentTarget.focus({ preventScroll: true })} onClick={back} className={cn(row, "h-9 font-semibold")}>
                      <ChevronLeft className="size-4 text-muted-foreground" aria-hidden="true" />
                      {title}
                    </button>
                  </div>
                )}
                {list.map((it, i) => (
                  <button
                    key={it.label}
                    type="button"
                    role={it.checked === undefined ? "menuitem" : "menuitemradio"}
                    aria-checked={it.checked}
                    aria-haspopup={it.children ? "menu" : undefined}
                    tabIndex={-1}
                    onPointerMove={(e) => e.currentTarget.focus({ preventScroll: true })}
                    onClick={() => choose(i)}
                    className={cn(row, it.danger && "text-red-600 focus:bg-red-500/10 dark:text-red-400")}
                  >
                    {it.icon && <it.icon className={cn("size-4 shrink-0", !it.danger && "text-muted-foreground")} aria-hidden="true" />}
                    <span className="min-w-0 flex-1 truncate">{it.label}</span>
                    {it.hint && <span className="max-w-28 truncate text-xs text-muted-foreground">{it.hint}</span>}
                    {it.checked && <Check className="size-4" aria-hidden="true" />}
                    {it.children && <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />}
                  </button>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
