"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BarChart3, ChevronDown, Layers, Menu, Shield, Workflow, X, Zap, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface NavSubItem {
  label: string;
  href: string;
  description?: string;
  icon?: LucideIcon;
}

export interface NavItem {
  label: string;
  href?: string;
  /** When set, the item opens a dropdown panel instead of linking. */
  items?: NavSubItem[];
}

export interface BlurStickyNavbarProps {
  /** Logo or wordmark slot. */
  logo?: ReactNode;
  links?: NavItem[];
  /** Label of the link that is the current page. */
  activeLabel?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  /** Pixels scrolled before the bar turns frosted. */
  blurAfter?: number;
  className?: string;
}

function DefaultLogo() {
  return (
    <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
      <span className="relative grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
        <span className="size-2.5 rounded-full border-2 border-current" />
      </span>
      Orbitly
    </span>
  );
}

const DEFAULT_LINKS: NavItem[] = [
  {
    label: "Product",
    items: [
      { label: "Pipelines", href: "#", description: "Automate builds from commit to deploy.", icon: Workflow },
      { label: "Insights", href: "#", description: "Live metrics for every release.", icon: BarChart3 },
      { label: "Environments", href: "#", description: "Preview every branch in seconds.", icon: Layers },
      { label: "Guardrails", href: "#", description: "Policies, approvals and audit trails.", icon: Shield },
    ],
  },
  { label: "Customers", href: "#" },
  { label: "Pricing", href: "#" },
  { label: "Docs", href: "#" },
  { label: "Changelog", href: "#" },
];

export default function BlurStickyNavbar({
  logo = <DefaultLogo />,
  links = DEFAULT_LINKS,
  activeLabel = "Pricing",
  ctaLabel = "Start free",
  ctaHref = "#",
  secondaryLabel = "Sign in",
  secondaryHref = "#",
  blurAfter = 8,
  className,
}: BlurStickyNavbarProps) {
  const uid = useId();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > blurAfter);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [blurAfter]);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Focus trap + escape for the mobile menu.
  useEffect(() => {
    if (!mobileOpen) return;
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMobile();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const nodes = [toggleRef.current, ...panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter(
        (n): n is HTMLElement => !!n,
      );
      const firstEl = nodes[0];
      const lastEl = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => {
      if (mq.matches) setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [mobileOpen, closeMobile]);

  // Close desktop dropdown on outside click / escape.
  useEffect(() => {
    if (!dropdown) return;
    const onDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setDropdown(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdown(null);
        document.getElementById(`${uid}-trigger-${dropdown}`)?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropdown, uid]);

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  const openSoon = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setDropdown(label);
  };
  const closeSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setDropdown(null), 140);
  };

  const keyName = (s: string) => s.replace(/\W+/g, "-");
  const frosted = scrolled || mobileOpen;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-[background-color,border-color,box-shadow] duration-300",
        frosted ? "border-border bg-background/75 shadow-sm backdrop-blur-xl" : "border-transparent bg-transparent",
        className,
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#" aria-label="Home" className="shrink-0 rounded-md text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          {logo}
        </a>

        <nav ref={navRef} aria-label="Main" className="relative hidden md:block" onMouseLeave={() => setHovered(null)}>
          <ul className="flex items-center gap-1">
            {links.map((item) => {
              const active = item.label === activeLabel;
              const isOpen = dropdown === item.label;
              const pill = hovered === item.label && (
                <motion.span
                  layoutId={`${uid}-hover`}
                  className="absolute inset-0 -z-10 rounded-full bg-muted"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                />
              );
              const base =
                "relative isolate inline-flex h-9 items-center gap-1 rounded-full px-3.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";
              if (item.items) {
                const panelId = `${uid}-panel-${keyName(item.label)}`;
                return (
                  <li key={item.label} className="relative" onMouseEnter={() => openSoon(item.label)} onMouseLeave={closeSoon}>
                    <button
                      id={`${uid}-trigger-${item.label}`}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onMouseEnter={() => setHovered(item.label)}
                      onClick={() => setDropdown(isOpen ? null : item.label)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setDropdown(item.label);
                          requestAnimationFrame(() => document.querySelector<HTMLElement>(`#${CSS.escape(panelId)} a`)?.focus());
                        }
                      }}
                      className={cn(base, isOpen || active ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                      {pill}
                      {item.label}
                      <ChevronDown className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} aria-hidden />
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                          transition={{ duration: 0.16 }}
                          className="absolute top-full left-0 pt-2"
                        >
                          <ul className="grid w-[30rem] grid-cols-2 gap-1 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl">
                            {item.items.map((sub) => {
                              const Icon = sub.icon ?? Zap;
                              return (
                                <li key={sub.label}>
                                  <a
                                    href={sub.href}
                                    onClick={() => setDropdown(null)}
                                    className="group flex gap-3 rounded-xl p-3 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                  >
                                    <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-background text-foreground transition-colors group-hover:border-foreground/20">
                                      <Icon className="size-4" aria-hidden />
                                    </span>
                                    <span>
                                      <span className="block text-sm font-medium">{sub.label}</span>
                                      {sub.description && <span className="mt-0.5 block text-xs text-muted-foreground">{sub.description}</span>}
                                    </span>
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              }
              return (
                <li key={item.label}>
                  <a
                    href={item.href ?? "#"}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={() => setHovered(item.label)}
                    className={cn(base, active ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                  >
                    {pill}
                    {item.label}
                    {active && <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground" aria-hidden />}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={secondaryHref}
            className="hidden h-9 items-center rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:inline-flex"
          >
            {secondaryLabel}
          </a>
          <a
            href={ctaHref}
            className="hidden h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:inline-flex"
          >
            {ctaLabel}
          </a>
          <button
            ref={toggleRef}
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls={`${uid}-mobile`}
            onClick={() => setMobileOpen((o) => !o)}
            className="grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:hidden"
          >
            {mobileOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={panelRef}
            id={`${uid}-mobile`}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <nav aria-label="Mobile" className="mx-auto max-h-[calc(100dvh-4rem)] max-w-6xl overflow-y-auto px-4 py-4 sm:px-6">
              <ul className="space-y-1">
                {links.map((item) =>
                  item.items ? (
                    <li key={item.label}>
                      <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{item.label}</p>
                      <ul className="grid gap-1 sm:grid-cols-2">
                        {item.items.map((sub) => {
                          const Icon = sub.icon ?? Zap;
                          return (
                            <li key={sub.label}>
                              <a
                                href={sub.href}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                              >
                                <Icon className="size-4 text-muted-foreground" aria-hidden />
                                {sub.label}
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ) : (
                    <li key={item.label}>
                      <a
                        href={item.href ?? "#"}
                        aria-current={item.label === activeLabel ? "page" : undefined}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "block rounded-xl px-3 py-2.5 text-base font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                          item.label === activeLabel ? "bg-muted text-foreground" : "text-foreground/80",
                        )}
                      >
                        {item.label}
                      </a>
                    </li>
                  ),
                )}
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4">
                <a
                  href={secondaryHref}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border text-sm font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {secondaryLabel}
                </a>
                <a
                  href={ctaHref}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
                >
                  {ctaLabel}
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
