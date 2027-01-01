"use client";

import { useEffect, useId, useRef, useState, type ReactNode, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const noop = () => () => {};

export interface NavSubLink {
  label: string;
  href: string;
  description?: string;
  icon?: ReactNode;
}

export interface NavItem {
  label: string;
  href?: string;
  /** When present the item opens a dropdown instead of linking. */
  children?: NavSubLink[];
}

export interface DropdownMegaNavbarProps {
  logo: ReactNode;
  items: NavItem[];
  cta?: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** Label of a dropdown to show open on first render. */
  defaultOpen?: string;
  className?: string;
}

/** A sticky navbar with described dropdowns on desktop and a slide-in sheet with accordions on mobile. */
export default function DropdownMegaNavbar({ logo, items, cta, secondary, defaultOpen, className }: DropdownMegaNavbarProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null);
  const [sheet, setSheet] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  // When hover just opened a menu, the click that follows should keep it open, not toggle it shut.
  const hoverOpenedAt = useRef(0);
  const base = useId();
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the desktop dropdown on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        document.getElementById(`${base}-${open}-btn`)?.focus();
        setOpen(null);
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, base]);

  // Mobile sheet: lock scroll, trap focus, Escape closes.
  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const back = menuBtn.current;
    window.setTimeout(() => sheetRef.current?.querySelector<HTMLElement>("button, a")?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheet(false);
      if (e.key !== "Tab" || !sheetRef.current) return;
      const nodes = [...sheetRef.current.querySelectorAll<HTMLElement>("button, a")];
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      back?.focus();
    };
  }, [sheet]);

  const hoverOpen = (label: string, at: number) => {
    window.clearTimeout(closeTimer.current);
    if (open !== label) hoverOpenedAt.current = at;
    setOpen(label);
  };
  const toggle = (label: string, at: number) => {
    const fresh = at - hoverOpenedAt.current < 400;
    setOpen((o) => (o === label && !fresh ? null : label));
  };
  const hoverClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 160);
  };

  return (
    <header
      ref={bar}
      className={cn(
        "sticky top-0 z-40 w-full transition-[background-color,box-shadow,border-color] duration-300",
        scrolled ? "border-b bg-background/80 shadow-sm backdrop-blur-xl" : "border-b border-transparent bg-background",
        className,
      )}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <a href="#" className="shrink-0 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{logo}</a>

        <ul className="hidden items-center gap-1 lg:flex">
          {items.map((it) => (
            <li key={it.label} className="relative" onMouseEnter={(e) => it.children && hoverOpen(it.label, e.timeStamp)} onMouseLeave={() => it.children && hoverClose()}>
              {it.children ? (
                <button
                  id={`${base}-${it.label}-btn`}
                  type="button"
                  aria-expanded={open === it.label}
                  aria-controls={`${base}-${it.label}-menu`}
                  onClick={(e) => toggle(it.label, e.timeStamp)}
                  className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-expanded:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {it.label}
                  <ChevronDown className={cn("size-3.5 transition-transform duration-200", open === it.label && "rotate-180")} aria-hidden="true" />
                </button>
              ) : (
                <a href={it.href} className="inline-flex h-9 items-center rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {it.label}
                </a>
              )}

              <AnimatePresence>
                {it.children && open === it.label && (
                  <motion.div
                    id={`${base}-${it.label}-menu`}
                    initial={{ opacity: 0, y: reduce ? 0 : 8, scale: reduce ? 1 : 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: reduce ? 0 : 6, scale: reduce ? 1 : 0.98 }}
                    transition={{ duration: reduce ? 0 : 0.16, ease: "easeOut" }}
                    className="absolute left-0 top-full z-50 pt-2"
                  >
                    <ul className="grid w-[30rem] grid-cols-2 gap-1 rounded-2xl border bg-popover p-2 text-popover-foreground shadow-xl">
                      {it.children.map((c) => (
                        <li key={c.label}>
                          <a href={c.href} onClick={() => setOpen(null)} className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none">
                            {c.icon && <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-background">{c.icon}</span>}
                            <span className="grid gap-0.5">
                              <span className="text-sm font-medium">{c.label}</span>
                              {c.description && <span className="text-xs leading-snug text-muted-foreground">{c.description}</span>}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          ))}
        </ul>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          {secondary && <a href={secondary.href} className="inline-flex h-9 items-center rounded-full px-4 text-sm font-medium hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{secondary.label}</a>}
          {cta && <a href={cta.href} className="inline-flex h-9 items-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{cta.label}</a>}
        </div>

        <button ref={menuBtn} type="button" onClick={() => setSheet(true)} aria-label="Open menu" aria-expanded={sheet} className="ml-auto grid size-10 place-items-center rounded-full hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </nav>

      {mounted && createPortal(
      <AnimatePresence>
        {sheet && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSheet(false)} aria-hidden="true" />
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: reduce ? 0 : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 36 }}
              className="absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] flex-col bg-background shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between border-b px-4">
                <span>{logo}</span>
                <button type="button" onClick={() => setSheet(false)} aria-label="Close menu" className="grid size-10 place-items-center rounded-full hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
              <ul className="grid flex-1 content-start gap-1 overflow-y-auto p-3">
                {items.map((it) => (
                  <li key={it.label}>
                    {it.children ? (
                      <>
                        <button type="button" aria-expanded={section === it.label} onClick={() => setSection((s) => (s === it.label ? null : it.label))} className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left font-medium hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          {it.label}
                          <ChevronDown className={cn("size-4 transition-transform", section === it.label && "rotate-180")} aria-hidden="true" />
                        </button>
                        <AnimatePresence initial={false}>
                          {section === it.label && (
                            <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }} className="overflow-hidden pl-3">
                              {it.children.map((c) => (
                                <li key={c.label}>
                                  <a href={c.href} onClick={() => setSheet(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                    {c.icon}
                                    {c.label}
                                  </a>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <a href={it.href} onClick={() => setSheet(false)} className="block rounded-xl px-3 py-3 font-medium hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{it.label}</a>
                    )}
                  </li>
                ))}
              </ul>
              <div className="grid gap-2 border-t p-4">
                {secondary && <a href={secondary.href} className="inline-flex h-11 items-center justify-center rounded-full border text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{secondary.label}</a>}
                {cta && <a href={cta.href} className="inline-flex h-11 items-center justify-center rounded-full bg-foreground text-sm font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{cta.label}</a>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </header>
  );
}
