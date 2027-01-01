"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/utils";

export interface HeaderLink {
  label: string;
  href: string;
}

export interface ScrollMorphHeaderProps {
  brand?: ReactNode;
  links?: HeaderLink[];
  cta?: HeaderLink;
  /** Scroll distance in px before the bar turns into a floating pill. */
  threshold?: number;
  /** Element that scrolls; defaults to the window. Useful inside a preview frame. */
  scrollRef?: RefObject<HTMLElement | null>;
  className?: string;
}

const DEFAULT_LINKS: HeaderLink[] = [
  { label: "Product", href: "#product" },
  { label: "Solutions", href: "#solutions" },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
  { label: "Docs", href: "#docs" },
];

/**
 * A full-width header that morphs into a floating, blurred pill once you scroll,
 * with a slide-down mobile drawer that traps nothing and closes on Escape.
 */
export default function ScrollMorphHeader({
  brand = (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid size-7 place-items-center rounded-lg bg-foreground text-[11px] font-bold text-background">N</span>
      Northwind
    </span>
  ),
  links = DEFAULT_LINKS,
  cta = { label: "Get started", href: "#start" },
  threshold = 24,
  scrollRef,
  className,
}: ScrollMorphHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const target: HTMLElement | Window = scrollRef?.current ?? window;
    const read = () => setScrolled((target instanceof Window ? target.scrollY : target.scrollTop) > threshold);
    read();
    target.addEventListener("scroll", read, { passive: true });
    return () => target.removeEventListener("scroll", read);
  }, [scrollRef, threshold]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 320, damping: 32 };

  return (
    <header className={cn("sticky top-0 z-50 w-full px-3 pt-3", className)}>
      <motion.div
        initial={false}
        animate={{
          maxWidth: scrolled ? 860 : 1200,
          borderRadius: scrolled ? 999 : 16,
          paddingLeft: scrolled ? 14 : 8,
          paddingRight: scrolled ? 8 : 8,
        }}
        transition={spring}
        className={cn(
          "mx-auto flex h-14 items-center gap-4 border transition-[background-color,border-color,box-shadow] duration-300",
          scrolled
            ? "border-border/70 bg-background/75 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.25)] backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <a href="#" className="shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {brand}
        </a>

        <nav aria-label="Main" className="mx-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-full px-3.5 py-2 text-sm text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <a
            href={cta.href}
            className="hidden h-9 items-center gap-1 rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:inline-flex"
          >
            {cta.label} <ArrowUpRight className="size-3.5" />
          </a>
          <button
            ref={menuButton}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="smh-drawer"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex size-9 items-center justify-center rounded-full border bg-background outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="smh-drawer"
            aria-label="Mobile"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-[860px] origin-top rounded-2xl border bg-background/95 p-2 shadow-xl backdrop-blur-xl md:hidden"
          >
            <ul>
              {links.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * i }}
                >
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-4 py-3 text-[15px] font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <a
              href={cta.href}
              onClick={() => setOpen(false)}
              className="mt-2 flex h-11 items-center justify-center gap-1 rounded-xl bg-foreground text-sm font-medium text-background"
            >
              {cta.label} <ArrowUpRight className="size-3.5" />
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
