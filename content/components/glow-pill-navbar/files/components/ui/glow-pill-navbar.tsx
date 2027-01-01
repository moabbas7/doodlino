"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GlowNavLink {
  label: string;
  href: string;
}

export interface GlowPillNavbarProps {
  /** Logo slot. */
  logo?: ReactNode;
  links?: GlowNavLink[];
  /** Label of the link that starts active. Defaults to the first link. */
  defaultActive?: string;
  cta?: { label: string; href: string } | false;
  onNavigate?: (link: GlowNavLink) => void;
  /** Stick to the top of the viewport. */
  sticky?: boolean;
  className?: string;
}

const DEFAULT_LINKS: GlowNavLink[] = [
  { label: "Home", href: "#home" },
  { label: "Product", href: "#product" },
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
];

function DefaultLogo() {
  return (
    <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
      <span className="relative grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground" aria-hidden>
        <span className="size-2.5 rounded-full bg-primary-foreground" />
      </span>
      <span className="text-[15px]">Lumora</span>
    </span>
  );
}

function Tubelight({ reduce }: { reduce: boolean }) {
  return (
    <motion.span
      layoutId="glow-pill-active"
      className="absolute inset-0 -z-10 rounded-full bg-primary/[0.06] dark:bg-primary/[0.08]"
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
      aria-hidden
    >
      <span className="absolute -top-[9px] left-1/2 h-1 w-8 -translate-x-1/2 rounded-t-full bg-primary">
        <span className="absolute -top-2 -left-2 h-6 w-12 rounded-full bg-primary/20 blur-md" />
        <span className="absolute -top-1 h-6 w-8 rounded-full bg-primary/20 blur-md" />
        <span className="absolute top-0 left-2 h-4 w-4 rounded-full bg-primary/20 blur-sm" />
      </span>
    </motion.span>
  );
}

export default function GlowPillNavbar({
  logo = <DefaultLogo />,
  links = DEFAULT_LINKS,
  defaultActive,
  cta = { label: "Start free", href: "#signup" },
  onNavigate,
  sticky = true,
  className,
}: GlowPillNavbarProps) {
  const reduce = useReducedMotion() ?? false;
  const menuId = useId();
  const [active, setActive] = useState(defaultActive ?? links[0]?.label);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sticky) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 8));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [sticky]);

  // Focus trap and Escape for the mobile menu.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const toggle = toggleRef.current;
    const focusables = () => [toggle, ...Array.from(panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [])].filter(Boolean) as HTMLElement[];
    const raf = requestAnimationFrame(() => panel?.querySelector<HTMLElement>("a[href]")?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        toggle?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => mq.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const go = (l: GlowNavLink) => {
    setActive(l.label);
    setOpen(false);
    onNavigate?.(l);
  };

  return (
    <header className={cn("z-40 w-full px-3 pt-3 sm:px-6 sm:pt-5", sticky && "sticky top-0", className)}>
      <nav
        aria-label="Main"
        className={cn(
          "relative mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full border py-2 pr-2 pl-4 transition-[background-color,border-color,box-shadow] duration-300 motion-reduce:transition-none",
          scrolled || open
            ? "border-border bg-background/75 shadow-lg shadow-black/5 backdrop-blur-xl dark:shadow-black/30"
            : "border-border/60 bg-background/40 backdrop-blur-md",
        )}
      >
        <a href={links[0]?.href ?? "#"} className="shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" aria-label="Home">
          {logo}
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const isActive = l.label === active;
            return (
              <li key={l.label} className="relative">
                <a
                  href={l.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => go(l)}
                  className={cn(
                    "relative isolate block rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {l.label}
                  {isActive && <Tubelight reduce={reduce} />}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {cta && (
            <a
              href={cta.href}
              className="hidden h-9 items-center gap-1 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:inline-flex"
            >
              {cta.label}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          )}
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
            className="grid size-9 place-items-center rounded-full border border-border bg-background transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:hidden"
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              ref={panelRef}
              id={menuId}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: reduce ? 0.1 : 0.2, ease: "easeOut" }}
              className="absolute top-[calc(100%+0.5rem)] right-0 left-0 origin-top rounded-3xl border border-border bg-background/95 p-2 shadow-xl backdrop-blur-xl md:hidden"
            >
              <ul className="flex flex-col">
                {links.map((l, i) => {
                  const isActive = l.label === active;
                  return (
                    <motion.li
                      key={l.label}
                      initial={reduce ? false : { opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: reduce ? 0 : 0.03 * i }}
                    >
                      <a
                        href={l.href}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => go(l)}
                        className={cn(
                          "flex items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                          isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                        )}
                      >
                        {l.label}
                        {isActive && <span className="size-1.5 rounded-full bg-primary shadow-[0_0_10px_2px] shadow-primary/40" aria-hidden />}
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
              {cta && (
                <a
                  href={cta.href}
                  onClick={() => setOpen(false)}
                  className="mt-2 flex h-11 items-center justify-center gap-1 rounded-2xl bg-primary text-sm font-medium text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
                >
                  {cta.label}
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
