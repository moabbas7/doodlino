"use client";

import { motion, useReducedMotion } from "motion/react";
import { FolderPlus, type LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateAction {
  label: string;
  onClick?: () => void;
  href?: string;
  icon?: LucideIcon;
}

export interface DashedFrameEmptyStateProps {
  /** Icon shown in the centre tile. */
  icon?: LucideIcon;
  /** Optional small icons that float on either side of the main tile. */
  sideIcons?: [LucideIcon, LucideIcon];
  /** Replaces the icon tiles entirely, e.g. a custom illustration. */
  illustration?: ReactNode;
  title?: string;
  description?: string;
  primaryAction?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  /** Small line under the buttons, e.g. a docs hint. */
  footnote?: ReactNode;
  className?: string;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

function ActionButton({ action, variant }: { action: EmptyStateAction; variant: "primary" | "secondary" }) {
  const Icon = action.icon;
  const classes = cn(
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors",
    focusRing,
    variant === "primary"
      ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
      : "border border-border bg-background text-foreground hover:bg-muted",
  );
  const content = (
    <>
      {Icon && <Icon className="size-4" aria-hidden />}
      {action.label}
    </>
  );
  if (action.href) {
    return (
      <a href={action.href} className={classes} onClick={action.onClick}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={classes} onClick={action.onClick}>
      {content}
    </button>
  );
}

/** A dashed-border empty state card with stacked icon tiles, a message and up to two actions. */
export default function DashedFrameEmptyState({
  icon: Icon = FolderPlus,
  sideIcons,
  illustration,
  title = "No projects yet",
  description = "Projects group your files, members and deploys in one place. Create your first one to get started.",
  primaryAction = { label: "Create project" },
  secondaryAction,
  footnote,
  className,
}: DashedFrameEmptyStateProps) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const [LeftIcon, RightIcon] = sideIcons ?? [];

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "relative mx-auto flex w-full max-w-xl flex-col items-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-card px-6 py-12 text-center text-card-foreground sm:px-12 sm:py-14",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,var(--color-muted),transparent_70%)]"
      />
      <div className="relative mb-6 flex h-16 items-end justify-center" aria-hidden>
        {illustration ?? (
          <>
            {LeftIcon && (
              <motion.span
                className="relative top-1.5 left-2.5 grid size-12 -rotate-6 place-items-center rounded-xl border border-border bg-background text-muted-foreground shadow-sm"
                initial={reduce ? false : { opacity: 0, x: 12, rotate: 0 }}
                animate={{ opacity: 1, x: 0, rotate: -6 }}
                whileHover={reduce ? undefined : { x: -4, rotate: -12, y: -2 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
              >
                <LeftIcon className="size-5" />
              </motion.span>
            )}
            <motion.span
              className="relative z-10 grid size-14 place-items-center rounded-xl border border-border bg-background text-foreground shadow-md"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={reduce ? undefined : { y: -4 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <Icon className="size-6" />
            </motion.span>
            {RightIcon && (
              <motion.span
                className="relative top-1.5 right-2.5 grid size-12 rotate-6 place-items-center rounded-xl border border-border bg-background text-muted-foreground shadow-sm"
                initial={reduce ? false : { opacity: 0, x: -12, rotate: 0 }}
                animate={{ opacity: 1, x: 0, rotate: 6 }}
                whileHover={reduce ? undefined : { x: 4, rotate: 12, y: -2 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
              >
                <RightIcon className="size-5" />
              </motion.span>
            )}
          </>
        )}
      </div>

      <h2 id={titleId} className="relative text-lg font-semibold tracking-tight text-balance">
        {title}
      </h2>
      <p className="relative mt-2 max-w-sm text-sm leading-relaxed text-pretty text-muted-foreground">{description}</p>

      {(primaryAction || secondaryAction) && (
        <div className="relative mt-7 flex w-full flex-col-reverse items-stretch justify-center gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          {secondaryAction && <ActionButton action={secondaryAction} variant="secondary" />}
          {primaryAction && <ActionButton action={primaryAction} variant="primary" />}
        </div>
      )}

      {footnote && <p className="relative mt-5 text-xs text-muted-foreground">{footnote}</p>}
    </section>
  );
}
