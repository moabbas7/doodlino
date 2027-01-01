import type { ComponentType, ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils";

export interface EmptyAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface DashedEmptyStateProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  description?: ReactNode;
  action?: EmptyAction;
  secondary?: EmptyAction;
  className?: string;
}

function ActionButton({ a, primary }: { a: EmptyAction; primary?: boolean }) {
  const cls = cn(
    "inline-flex h-9 items-center justify-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    primary ? "bg-primary text-primary-foreground hover:opacity-90" : "border bg-background hover:bg-muted",
  );
  return a.href ? <a href={a.href} className={cls}>{a.label}</a> : <button type="button" onClick={a.onClick} className={cls}>{a.label}</button>;
}

/** An empty state in a dashed frame: a stacked icon, a title, a line of help and up to two actions. */
export default function DashedEmptyState({ icon: Icon, title, description, action, secondary, className }: DashedEmptyStateProps) {
  return (
    <div className={cn("grid w-full justify-items-center gap-4 rounded-3xl border-2 border-dashed px-6 py-14 text-center", className)}>
      <div className="relative" aria-hidden="true">
        <span className="absolute inset-0 -rotate-12 rounded-2xl border bg-muted" />
        <span className="absolute inset-0 rotate-12 rounded-2xl border bg-muted" />
        <span className="relative grid size-14 place-items-center rounded-2xl border bg-card shadow-sm">
          <Icon className="size-6 text-muted-foreground" />
        </span>
      </div>
      <div className="max-w-sm">
        <h3 className="mt-2 text-lg font-semibold">{title}</h3>
        {description && <p className="mt-1.5 text-sm text-muted-foreground text-pretty">{description}</p>}
      </div>
      {(action || secondary) && (
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {action && <ActionButton a={action} primary />}
          {secondary && <ActionButton a={secondary} />}
        </div>
      )}
    </div>
  );
}
