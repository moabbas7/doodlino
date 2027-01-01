import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondary,
  className,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondary?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex w-full max-w-md flex-col items-center rounded-3xl border border-dashed px-8 py-12 text-center", className)}>
      <style>{`
        @keyframes es-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
        @media (prefers-reduced-motion: reduce) { .es-float { animation: none !important } }
      `}</style>
      <div className="relative mb-6">
        <div className="absolute inset-0 -z-10 scale-150 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--foreground)_10%,transparent),transparent_70%)]" />
        <div className="relative flex items-end gap-1.5">
          <span className="h-14 w-11 -rotate-12 rounded-xl border bg-card shadow-sm" />
          <span className="es-float relative z-10 flex size-16 items-center justify-center rounded-2xl border bg-background shadow-lg" style={{ animation: "es-float 3.5s ease-in-out infinite" }}>
            <Icon className="size-7 text-muted-foreground" strokeWidth={1.5} />
          </span>
          <span className="h-14 w-11 rotate-12 rounded-xl border bg-card shadow-sm" />
        </div>
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-xs text-sm text-pretty text-muted-foreground">{description}</p>
      {(actionLabel || secondary) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-transform active:scale-95"
            >
              <Plus className="size-4" /> {actionLabel}
            </button>
          )}
          {secondary}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
