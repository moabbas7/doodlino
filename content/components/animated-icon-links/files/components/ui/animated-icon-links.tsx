"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, BookOpen, GitBranch, Mail, MessageSquare, Rss, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type IconLinkVariant = "inline" | "pill" | "icon";

export interface IconLinkProps {
  href: string;
  label: string;
  icon?: LucideIcon;
  variant?: IconLinkVariant;
  /** Opens in a new tab with rel="noopener noreferrer". */
  external?: boolean;
  /** Shown after the label for pills, e.g. a count. */
  meta?: ReactNode;
  className?: string;
}

/** A single link with an icon. Use `inline` inside running text. */
export function IconLink({ href, label, icon: Icon = ArrowUpRight, variant = "inline", external, meta, className }: IconLinkProps) {
  const reduce = useReducedMotion();
  const ext = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const iconMotion = reduce
    ? {}
    : {
        variants: { rest: { x: 0, y: 0, rotate: 0, scale: 1 }, hover: variant === "icon" ? { scale: 1.12, rotate: -8 } : { x: 2, y: -2 } },
        transition: { type: "spring" as const, stiffness: 420, damping: 18 },
      };

  if (variant === "icon") {
    return (
      <motion.a
        href={href}
        aria-label={label}
        title={label}
        {...ext}
        initial="rest"
        whileHover="hover"
        whileFocus="hover"
        whileTap={reduce ? undefined : { scale: 0.9 }}
        className={cn(
          "relative inline-flex size-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition-colors",
          "hover:border-foreground/20 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
          className,
        )}
      >
        <motion.span {...iconMotion} className="inline-flex">
          <Icon className="size-5" aria-hidden />
        </motion.span>
      </motion.a>
    );
  }

  if (variant === "pill") {
    return (
      <motion.a
        href={href}
        {...ext}
        initial="rest"
        whileHover="hover"
        whileFocus="hover"
        whileTap={reduce ? undefined : { scale: 0.97 }}
        className={cn(
          "group inline-flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pr-3 pl-1.5 text-sm font-medium text-card-foreground shadow-sm transition-colors",
          "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
          className,
        )}
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <motion.span {...iconMotion} className="inline-flex">
            <Icon className="size-3.5" aria-hidden />
          </motion.span>
        </span>
        {label}
        {meta != null && <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground tabular-nums group-hover:bg-background">{meta}</span>}
      </motion.a>
    );
  }

  return (
    <motion.a
      href={href}
      {...ext}
      initial="rest"
      whileHover="hover"
      whileFocus="hover"
      className={cn(
        "group relative inline-flex items-baseline gap-0.5 rounded-sm font-medium text-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
        className,
      )}
    >
      <span className="relative">
        {label}
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-100 bg-foreground/25 transition-transform duration-300 group-hover:bg-foreground group-focus-visible:bg-foreground motion-reduce:transition-none"
        />
      </span>
      <motion.span {...iconMotion} className="inline-flex self-center">
        <Icon className="size-[0.9em]" aria-hidden />
      </motion.span>
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </motion.a>
  );
}

export interface AnimatedIconLinksProps {
  links?: Omit<IconLinkProps, "variant">[];
  variant?: IconLinkVariant;
  /** Accessible name for the link group. */
  label?: string;
  className?: string;
}

const DEFAULT_LINKS: Omit<IconLinkProps, "variant">[] = [
  { href: "#docs", label: "Documentation", icon: BookOpen },
  { href: "#source", label: "Source code", icon: GitBranch, meta: "4.2k" },
  { href: "#community", label: "Community", icon: MessageSquare, meta: "812" },
  { href: "#changelog", label: "Changelog", icon: Rss },
  { href: "#contact", label: "Email us", icon: Mail },
];

/** A row of icon links in one of three styles. */
export default function AnimatedIconLinks({ links = DEFAULT_LINKS, variant = "pill", label = "Project links", className }: AnimatedIconLinksProps) {
  return (
    <nav aria-label={label} className={cn("w-full", className)}>
      <ul className={cn("flex flex-wrap items-center", variant === "inline" ? "gap-x-5 gap-y-2" : variant === "icon" ? "gap-2" : "gap-2.5")}>
        {links.map((l) => (
          <li key={l.href + l.label}>
            <IconLink {...l} variant={variant} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
