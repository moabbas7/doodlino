"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BarChart3,
  CalendarDays,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SidebarNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  active?: boolean;
  badge?: string | number;
}

export interface HoverExpandSidebarProps {
  items?: SidebarNavItem[];
  footerItems?: SidebarNavItem[];
  brand?: string;
  user?: { name: string; email: string; avatar: string };
  /** Page content shown beside the sidebar. */
  children?: ReactNode;
  onNavigate?: (item: SidebarNavItem) => void;
  className?: string;
}

const DEFAULT_ITEMS: SidebarNavItem[] = [
  { label: "Dashboard", href: "#dashboard", icon: LayoutDashboard, active: true },
  { label: "Inbox", href: "#inbox", icon: Inbox, badge: 12 },
  { label: "Projects", href: "#projects", icon: FolderKanban },
  { label: "Calendar", href: "#calendar", icon: CalendarDays },
  { label: "Team", href: "#team", icon: Users },
  { label: "Reports", href: "#reports", icon: BarChart3 },
];

const DEFAULT_FOOTER: SidebarNavItem[] = [
  { label: "Settings", href: "#settings", icon: Settings },
  { label: "Log out", href: "#logout", icon: LogOut },
];

const DEFAULT_USER = { name: "Maya Lindqvist", email: "maya@northwind.studio", avatar: "https://i.pravatar.cc/80?img=47" };

function Logo({ show, brand }: { show: boolean; brand: string }) {
  return (
    <div className="flex h-10 items-center gap-3 px-2">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
        {brand.charAt(0)}
      </span>
      <AnimatePresence initial={false}>
        {show && (
          <motion.span
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.15 }}
            className="truncate text-base font-semibold tracking-tight text-foreground"
          >
            {brand}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavLink({
  item,
  show,
  onClick,
}: {
  item: SidebarNavItem;
  show: boolean;
  onClick: (item: SidebarNavItem) => void;
}) {
  const Icon = item.icon;
  return (
    <a
      href={item.href}
      onClick={() => onClick(item)}
      aria-current={item.active ? "page" : undefined}
      title={show ? undefined : item.label}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        item.active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
      )}
    >
      {item.active && <span aria-hidden className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-primary" />}
      <Icon className="size-5 shrink-0" aria-hidden />
      <AnimatePresence initial={false}>
        {show && (
          <motion.span
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.15 }}
            className="flex-1 truncate whitespace-nowrap"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {item.badge !== undefined &&
        (show ? (
          <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">{item.badge}</span>
        ) : (
          <span aria-hidden className="absolute top-2 right-2 size-2 rounded-full bg-primary" />
        ))}
    </a>
  );
}

function Panel({
  show,
  brand,
  items,
  footerItems,
  user,
  onClick,
}: {
  show: boolean;
  brand: string;
  items: SidebarNavItem[];
  footerItems: SidebarNavItem[];
  user: HoverExpandSidebarProps["user"];
  onClick: (item: SidebarNavItem) => void;
}) {
  return (
    <div className="flex h-full flex-col gap-6 p-3">
      <Logo show={show} brand={brand} />
      <nav aria-label="Main" className="flex flex-1 flex-col gap-1">
        {items.map((it) => (
          <NavLink key={it.href} item={it} show={show} onClick={onClick} />
        ))}
      </nav>
      <div className="flex flex-col gap-1 border-t border-border pt-3">
        {footerItems.map((it) => (
          <NavLink key={it.href} item={it} show={show} onClick={onClick} />
        ))}
        {user && (
          <div className="mt-2 flex h-12 items-center gap-3 px-1.5">
            <img src={user.avatar} alt={user.name} width={32} height={32} className="size-8 shrink-0 rounded-full object-cover" />
            <AnimatePresence initial={false}>
              {show && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="min-w-0"
                >
                  <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

/** App sidebar that rests as an icon rail and slides open on hover or focus; becomes an off-canvas drawer on small screens. */
export default function HoverExpandSidebar({
  items = DEFAULT_ITEMS,
  footerItems = DEFAULT_FOOTER,
  brand = "Northwind",
  user = DEFAULT_USER,
  children,
  onNavigate,
  className,
}: HoverExpandSidebarProps) {
  const reduce = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawer) return;
    closeRef.current?.focus();
    const trigger = openRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [drawer]);

  const handle = (item: SidebarNavItem) => {
    onNavigate?.(item);
    setDrawer(false);
  };

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 34 };

  return (
    <div className={cn("relative flex h-full min-h-[560px] w-full bg-background text-foreground", className)}>
      {/* desktop rail */}
      <motion.aside
        aria-label="Sidebar"
        className="hidden shrink-0 overflow-hidden border-r border-border bg-card md:block"
        initial={false}
        animate={{ width: expanded ? 248 : 68 }}
        transition={spring}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        onFocus={() => setExpanded(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setExpanded(false);
        }}
      >
        <div className="h-full w-[248px]">
          <Panel show={expanded} brand={brand} items={items} footerItems={footerItems} user={user} onClick={handle} />
        </div>
      </motion.aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              key="scrim"
              className="absolute inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
              onClick={() => setDrawer(false)}
              aria-hidden
            />
            <motion.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
              className="absolute inset-y-0 left-0 z-50 w-[min(280px,85%)] border-r border-border bg-card shadow-2xl md:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={spring}
            >
              <button
                ref={closeRef}
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Close navigation"
                className="absolute top-4 right-3 z-10 grid size-8 place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" />
              </button>
              <Panel show brand={brand} items={items} footerItems={footerItems} user={user} onClick={handle} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-border px-4 md:hidden">
          <button
            ref={openRef}
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open navigation"
            aria-expanded={drawer}
            className="grid size-9 place-items-center rounded-md text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Menu className="size-5" />
          </button>
          <span className="font-semibold tracking-tight">{brand}</span>
        </header>
        <main className="min-w-0 flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
