"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "info" | "success" | "warning" | "error";

const V: Record<Variant, { icon: typeof Info; box: string; icon_: string; bar: string }> = {
  info: { icon: Info, box: "border-sky-500/30 bg-sky-500/5", icon_: "text-sky-600 dark:text-sky-400", bar: "bg-sky-500" },
  success: { icon: CircleCheck, box: "border-emerald-500/30 bg-emerald-500/5", icon_: "text-emerald-600 dark:text-emerald-400", bar: "bg-emerald-500" },
  warning: { icon: TriangleAlert, box: "border-amber-500/30 bg-amber-500/5", icon_: "text-amber-600 dark:text-amber-400", bar: "bg-amber-500" },
  error: { icon: CircleAlert, box: "border-red-500/30 bg-red-500/5", icon_: "text-red-600 dark:text-red-400", bar: "bg-red-500" },
};

export function InlineAlert({
  variant = "info",
  title,
  children,
  action,
  dismissible = true,
  onDismiss,
  className,
}: {
  variant?: Variant;
  title: string;
  children?: React.ReactNode;
  action?: { label: string; onClick: () => void };
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}) {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const v = V[variant];
  if (gone) return null;

  return (
    <div
      role={variant === "error" || variant === "warning" ? "alert" : "status"}
      onTransitionEnd={() => {
        if (leaving) {
          setGone(true);
          onDismiss?.();
        }
      }}
      className={cn(
        "relative flex w-full max-w-lg gap-3 overflow-hidden rounded-2xl border p-4 pl-5 transition-all duration-300",
        v.box,
        leaving ? "-translate-y-1 scale-[0.98] opacity-0" : "animate-in fade-in slide-in-from-top-1",
        className,
      )}
    >
      <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1", v.bar)} />
      <v.icon className={cn("mt-0.5 size-5 shrink-0", v.icon_)} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        {children && <div className="mt-1 text-sm text-muted-foreground">{children}</div>}
        {action && (
          <button type="button" onClick={action.onClick} className={cn("mt-2 text-sm font-semibold underline-offset-4 hover:underline", v.icon_)}>
            {action.label}
          </button>
        )}
      </div>
      {dismissible && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => setLeaving(true)}
          className="-mt-1 -mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

export default InlineAlert;
