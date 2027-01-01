"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PanelLeftClose, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SidebarLink {
  label: string;
  href?: string;
  count?: number;
  /** A small dot in this colour in front of the name. */
  dot?: string;
}
export interface SidebarSection {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Marks the icon when something is waiting there. */
  alert?: boolean;
  groups: { title?: string; links: SidebarLink[] }[];
  /** Shown at the bottom of the panel. */
  footer?: ReactNode;
}
export interface TwoLevelSidebarProps {
  sections: SidebarSection[];
  logo: ReactNode;
  /** At the foot of the rail, for example the account picture. */
  account?: ReactNode;
  defaultSection?: string;
  defaultLink?: string;
  onNavigate?: (section: string, link: string) => void;
  children?: ReactNode;
  className?: string;
}

/**
 * Two levels of navigation side by side: a slim rail of icons, and a panel with the pages of the
 * chosen area. Press the same icon again to fold the panel away. On a phone the panel lies over
 * the page and closes once a page is picked.
 */
export default function TwoLevelSidebar({ sections, logo, account, defaultSection, defaultLink, onNavigate, children, className }: TwoLevelSidebarProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [at, setAt] = useState(() => Math.max(0, sections.findIndex((s) => s.id === defaultSection)));
  const [page, setPage] = useState(defaultLink ?? sections[0].groups[0].links[0].label);
  const [way, setWay] = useState(1);
  /** "auto" is open on a wide screen and closed on a phone, without knowing which one it is. */
  const [open, setOpen] = useState<boolean | "auto">("auto");
  const section = sections[at];
  const t = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 480, damping: 42 };

  const choose = (i: number) => {
    if (i === at) {
      const shown = open === "auto" ? window.matchMedia("(min-width: 48rem)").matches : open;
      return setOpen(!shown);
    }
    setWay(i > at ? 1 : -1);
    setAt(i);
    setOpen(true);
  };
  const go = (label: string) => {
    setPage(label);
    onNavigate?.(section.id, label);
    if (window.matchMedia("(max-width: 47.99rem)").matches) setOpen(false);
  };

  return (
    <div className={cn("relative flex overflow-hidden bg-background", className)}>
      <nav aria-label="Areas" className="z-20 flex w-16 shrink-0 flex-col items-center gap-1 border-r bg-muted py-3">
        <div className="mb-3 grid size-10 place-items-center">{logo}</div>
        {sections.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={s.label + (s.alert ? ", something new" : "")}
            aria-expanded={i === at && open !== false}
            aria-controls={`${id}-panel`}
            onClick={() => choose(i)}
            className={cn("group relative grid size-11 place-items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", i === at ? "text-background" : "text-muted-foreground hover:bg-accent hover:text-foreground")}
          >
            {i === at && <motion.span layoutId={`${id}-here`} transition={t} className="absolute inset-0 rounded-xl bg-foreground" />}
            <s.icon className="relative size-5" aria-hidden="true" />
            {s.alert && <span className={cn("absolute right-2 top-2 size-2 rounded-full bg-orange-500 ring-2", i === at ? "ring-foreground" : "ring-muted")} />}
            <span aria-hidden="true" className="pointer-events-none absolute left-full z-30 ml-2 hidden whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background opacity-0 transition-opacity group-hover:opacity-100 md:block">
              {s.label}
            </span>
          </button>
        ))}
        {account && <div className="mt-auto pt-3">{account}</div>}
      </nav>

      <div
        id={`${id}-panel`}
        inert={open === false}
        className={cn(
          "absolute inset-y-0 left-16 z-10 w-60 overflow-hidden border-r bg-background transition-[width,margin,translate,opacity,visibility] duration-300 ease-out motion-reduce:transition-none md:relative md:left-0",
          open === "auto" && "max-md:invisible max-md:-translate-x-full",
          open === true && "max-md:shadow-2xl",
          open === false && "max-md:invisible max-md:-translate-x-full md:-ml-px md:w-0 md:opacity-0",
        )}
      >
        <AnimatePresence initial={false} custom={way} mode="popLayout">
          <motion.div
            key={section.id}
            custom={way}
            variants={{ from: (w: number) => ({ y: w * 28, opacity: 0 }), here: { y: 0, opacity: 1 }, gone: (w: number) => ({ y: w * -28, opacity: 0 }) }}
            initial="from"
            animate="here"
            exit="gone"
            transition={reduce ? { duration: 0 } : { duration: 0.18 }}
            className="flex h-full w-60 flex-col"
          >
            <div className="flex h-16 shrink-0 items-center justify-between pl-5 pr-2">
              <h2 className="text-base font-semibold">{section.label}</h2>
              <button type="button" aria-label="Fold the panel" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <PanelLeftClose className="size-4" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label={section.label} className="flex-1 space-y-5 overflow-y-auto px-2.5 pb-4">
              {section.groups.map((g, i) => (
                <div key={g.title ?? i}>
                  {g.title && <h3 className="mb-1 px-2.5 text-xs font-medium text-muted-foreground">{g.title}</h3>}
                  <ul>
                    {g.links.map((l) => (
                      <li key={l.label}>
                        <a
                          href={l.href ?? "#"}
                          aria-current={l.label === page ? "page" : undefined}
                          onClick={(e) => {
                            if (!l.href) e.preventDefault();
                            go(l.label);
                          }}
                          className={cn("flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", l.label === page ? "bg-accent font-medium" : "text-muted-foreground hover:text-foreground")}
                        >
                          {l.dot && <span className="size-2 rounded-full" style={{ background: l.dot }} />}
                          <span className="min-w-0 flex-1 truncate">{l.label}</span>
                          {l.count !== undefined && <span className="text-xs tabular-nums text-muted-foreground">{l.count}</span>}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            {section.footer && <div className="border-t p-3">{section.footer}</div>}
          </motion.div>
        </AnimatePresence>
      </div>
      {open === true && <button type="button" aria-label="Close the panel" onClick={() => setOpen(false)} className="absolute inset-0 z-[5] bg-black/30 md:hidden" />}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
