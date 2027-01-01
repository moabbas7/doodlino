"use client";

import { useEffect, useId, useRef, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SidebarNavItem {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  active?: boolean;
  badge?: number;
}

export interface SidebarNavGroup {
  title?: string;
  items: SidebarNavItem[];
}

export interface RailCollapseSidebarProps {
  groups: SidebarNavGroup[];
  brand?: ReactNode;
  footer?: ReactNode;
  defaultCollapsed?: boolean;
  onNavigate?: (href: string) => void;
  /** The page next to the sidebar. */
  children?: ReactNode;
  className?: string;
}

function NavList({ groups, collapsed, onNavigate }: { groups: SidebarNavGroup[]; collapsed: boolean; onNavigate?: (href: string) => void }) {
  return (
    <div className="grid gap-5">
      {groups.map((g, gi) => (
        <div key={gi} className="grid gap-1">
          {g.title && <p className={cn("px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground transition-opacity", collapsed && "opacity-0")}>{g.title}</p>}
          <ul className="grid gap-0.5">
            {g.items.map(({ href, label, icon: Icon, active, badge }) => (
              <li key={href}>
                <a
                  href={href}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? label : undefined}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      onNavigate(href);
                    }
                  }}
                  className={cn(
                    "relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-foreground" />}
                  <Icon className="size-4 flex-none" aria-hidden="true" />
                  <span className={cn("truncate transition-opacity duration-200", collapsed && "sr-only")}>{label}</span>
                  {badge ? (
                    <span className={cn("ml-auto rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-5 text-primary-foreground tabular-nums", collapsed && "absolute right-1 top-0.5 ml-0 px-1 text-[10px] leading-4")}>{badge}</span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** A sidebar that folds to an icon rail on desktop and becomes an off-canvas drawer on phones. */
export default function RailCollapseSidebar({ groups, brand, footer, defaultCollapsed = false, onNavigate, children, className }: RailCollapseSidebarProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [drawer, setDrawer] = useState(false);
  const reduce = useReducedMotion();
  const drawerId = useId();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawer) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer]);

  const go = (href: string) => {
    setDrawer(false);
    onNavigate?.(href);
  };

  return (
    <div className={cn("relative flex w-full overflow-hidden rounded-2xl border border-border bg-background", className)}>
      <motion.aside
        aria-label="Sidebar"
        className="hidden flex-none flex-col border-r border-border bg-card md:flex"
        initial={false}
        animate={{ width: collapsed ? 64 : 240 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 34 }}
      >
        <div className="flex h-14 items-center gap-2 overflow-hidden border-b border-border px-3">
          <div className={cn("min-w-0 flex-1 transition-opacity", collapsed && "pointer-events-none opacity-0")}>{brand}</div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="grid size-9 flex-none place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {collapsed ? <PanelLeftOpen className="size-4" aria-hidden="true" /> : <PanelLeftClose className="size-4" aria-hidden="true" />}
          </button>
        </div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto overflow-x-hidden p-2">
          <NavList groups={groups} collapsed={collapsed} onNavigate={onNavigate} />
        </nav>
        {footer && <div className={cn("border-t border-border p-3 transition-opacity", collapsed && "opacity-0")}>{footer}</div>}
      </motion.aside>

      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="absolute inset-0 z-40 bg-foreground/30 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} aria-hidden="true" />
            <motion.aside
              id={drawerId}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
              className="absolute inset-y-0 left-0 z-50 flex w-72 max-w-[85%] flex-col bg-card shadow-2xl md:hidden"
              initial={reduce ? { opacity: 0 } : { x: "-100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              onAnimationComplete={(def) => {
                if (def && typeof def === "object" && "x" in def && def.x === "-100%") opener.current?.focus();
              }}
            >
              <div className="flex h-14 items-center justify-between border-b border-border px-3">
                <div className="min-w-0">{brand}</div>
                <button ref={closeBtn} type="button" onClick={() => setDrawer(false)} aria-label="Close navigation" className="grid size-9 place-items-center rounded-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Main" className="flex-1 overflow-y-auto p-2">
                <NavList groups={groups} collapsed={false} onNavigate={go} />
              </nav>
              {footer && <div className="border-t border-border p-3">{footer}</div>}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center gap-2 border-b border-border px-3 md:hidden">
          <button ref={opener} type="button" onClick={() => setDrawer(true)} aria-label="Open navigation" aria-expanded={drawer} aria-controls={drawerId} className="grid size-9 place-items-center rounded-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Menu className="size-4" aria-hidden="true" />
          </button>
          <div className="min-w-0">{brand}</div>
        </div>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
