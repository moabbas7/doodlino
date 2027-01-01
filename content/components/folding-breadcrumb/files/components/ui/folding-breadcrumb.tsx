"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, ChevronRight, Ellipsis } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href: string;
  icon?: ReactNode;
  /** Pages next to this one. They open from the arrow behind the crumb. */
  siblings?: { label: string; href: string }[];
}

export interface FoldingBreadcrumbProps {
  items: Crumb[];
  /** Called instead of following a link, for routers. */
  onNavigate?: (href: string) => void;
  className?: string;
}

interface MenuItem {
  label: string;
  href: string;
  current?: boolean;
}

function CrumbMenu({ trigger, name, items, go }: { trigger: ReactNode; name: string; items: MenuItem[]; go: (e: React.MouseEvent, href: string) => void }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const onKey = (e: KeyboardEvent) => {
    const links = [...(box.current?.querySelectorAll<HTMLAnchorElement>("[role=menuitem]") ?? [])];
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "Escape") {
      setOpen(false);
      box.current?.querySelector("button")?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      links[(i + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length]?.focus();
    }
  };

  return (
    <span ref={box} className="relative inline-flex" onKeyDown={onKey} onBlur={(e) => open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={name}
        onClick={() => setOpen(!open)}
        className={cn("grid h-8 min-w-6 place-items-center rounded-md px-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", open && "bg-accent text-foreground")}
      >
        {trigger}
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            role="menu"
            aria-label={name}
            initial={reduce ? false : { opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="absolute left-0 top-full z-30 mt-1.5 grid w-52 origin-top-left rounded-xl border bg-popover p-1 shadow-xl shadow-black/10"
          >
            {items.map((m) => (
              <a
                key={m.href}
                role="menuitem"
                href={m.href}
                aria-current={m.current ? "page" : undefined}
                onClick={(e) => {
                  setOpen(false);
                  go(e, m.href);
                }}
                className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm outline-none hover:bg-accent focus-visible:bg-accent"
              >
                <span className="truncate">{m.label}</span>
                {m.current && <Check className="size-4 shrink-0" aria-hidden="true" />}
              </a>
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/**
 * A breadcrumb that always fits on one line. When the space gets tight the middle of the path
 * folds into one menu, starting with the pages closest to the top, and unfolds again when there
 * is room. Crumbs with neighbours have a small arrow that jumps sideways.
 */
export default function FoldingBreadcrumb({ items, onNavigate, className }: FoldingBreadcrumbProps) {
  const reduce = useReducedMotion();
  const nav = useRef<HTMLElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(0);

  useEffect(() => {
    const box = nav.current;
    const row = ruler.current;
    if (!box || !row) return;
    const fit = () => {
      const w = [...row.children].map((c) => (c as HTMLElement).offsetWidth);
      const all = w.reduce((a, b) => a + b, 0);
      let gone = 0;
      let need = all;
      while (need > box.clientWidth && gone < w.length - 2) {
        gone += 1;
        need = all - w.slice(1, 1 + gone).reduce((a, b) => a + b, 0) + 48;
      }
      setHidden(gone);
    };
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    return () => watch.disconnect();
  }, [items]);

  const go = (e: React.MouseEvent, href: string) => {
    if (!onNavigate || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    onNavigate(href);
  };

  const first = items[0];
  const folded = items.slice(1, 1 + hidden);
  const rest = items.slice(1 + hidden);
  const move = { layout: !reduce, transition: reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 480, damping: 38 } };
  const slash = <ChevronRight className="mx-0.5 size-4 shrink-0 text-muted-foreground/50" aria-hidden="true" />;

  const crumb = (c: Crumb, last: boolean) => (
    <>
      <a
        href={c.href}
        aria-current={last ? "page" : undefined}
        onClick={(e) => go(e, c.href)}
        className={cn("flex h-8 min-w-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", last ? "font-medium text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}
      >
        {c.icon}
        <span className="truncate">{c.label}</span>
      </a>
      {c.siblings && <CrumbMenu name={`Pages next to ${c.label}`} trigger={<ChevronDown className="size-3.5" aria-hidden="true" />} go={go} items={[{ label: c.label, href: c.href, current: true }, ...c.siblings]} />}
    </>
  );

  return (
    <nav ref={nav} aria-label="Breadcrumb" className={cn("relative w-full min-w-0", className)}>
      {/* The full path, unseen, to know how much room it would take. */}
      <div ref={ruler} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 flex h-0 w-max overflow-hidden">
        {items.map((c, i) => (
          <span key={c.href} className="flex shrink-0 items-center whitespace-nowrap text-sm">
            {i > 0 && <span className="w-5" />}
            <span className="flex items-center gap-1.5 px-2 font-medium">
              {c.icon}
              {c.label}
            </span>
            {c.siblings && <span className="w-6" />}
          </span>
        ))}
      </div>
      <ol className="flex items-center">
        <motion.li {...move} className="flex items-center">
          {crumb(first, items.length === 1)}
        </motion.li>
        <AnimatePresence initial={false} mode="popLayout">
          {folded.length > 0 && (
            <motion.li key="fold" {...move} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="flex items-center">
              {slash}
              <CrumbMenu name={`${folded.length} more pages`} trigger={<Ellipsis className="size-4" aria-hidden="true" />} go={go} items={folded} />
            </motion.li>
          )}
          {rest.map((c, i) => (
            <motion.li key={c.href} {...move} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cn("flex items-center", i === rest.length - 1 && "min-w-0")}>
              {slash}
              {crumb(c, i === rest.length - 1)}
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </nav>
  );
}
