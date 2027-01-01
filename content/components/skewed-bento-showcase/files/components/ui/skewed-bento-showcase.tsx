import type { ReactNode } from "react";
import { BarChart3, FileText, Globe2, Lock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BentoTile {
  title: string;
  description: string;
  /** Visual shown at the top of the tile. Any React node. */
  header?: ReactNode;
  icon?: ReactNode;
  /** Optional link; the whole tile becomes focusable. */
  href?: string;
  /** Tailwind span classes, e.g. "md:col-span-2" or "md:row-span-2". */
  className?: string;
}

export interface SkewedBentoShowcaseProps {
  title?: string;
  subtitle?: string;
  tiles?: BentoTile[];
  className?: string;
}

function Skeleton({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-32 w-full overflow-hidden rounded-xl border border-border bg-muted/60 bg-[radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--foreground)_10%,transparent)_1px,transparent_0)] bg-[size:14px_14px]",
        className,
      )}
    >
      {children}
    </div>
  );
}

const DEFAULT_TILES: BentoTile[] = [
  {
    title: "Write with an assistant",
    description: "Drafts, rewrites and summaries that keep your tone of voice.",
    icon: <Sparkles className="size-4" />,
    className: "md:col-span-2",
    header: (
      <Skeleton className="flex-col justify-center gap-2 p-4">
        {[80, 62, 90].map((w, i) => (
          <div key={i} className="flex items-center gap-2 transition-transform duration-500 group-hover:translate-x-2" style={{ transitionDelay: `${i * 60}ms` }}>
            <span className="size-5 shrink-0 rounded-full bg-primary/80" />
            <span className="h-3 rounded-full bg-foreground/15" style={{ width: `${w}%` }} />
          </div>
        ))}
      </Skeleton>
    ),
  },
  {
    title: "Live analytics",
    description: "See every visit as it happens.",
    icon: <BarChart3 className="size-4" />,
    header: (
      <Skeleton className="items-end gap-1.5 p-4">
        {[40, 65, 50, 80, 58, 92, 70].map((h, i) => (
          <span key={i} className="flex-1 origin-bottom rounded-t bg-primary/70 transition-transform duration-500 group-hover:scale-y-110" style={{ height: `${h}%` }} />
        ))}
      </Skeleton>
    ),
  },
  {
    title: "Secure by default",
    description: "SSO, audit logs and encryption at rest.",
    icon: <Lock className="size-4" />,
    header: (
      <Skeleton className="items-center justify-center">
        <span className="grid size-16 place-items-center rounded-2xl border border-border bg-card shadow-sm transition-transform duration-500 group-hover:rotate-6">
          <Lock className="size-7 text-foreground" aria-hidden />
        </span>
      </Skeleton>
    ),
  },
  {
    title: "Docs that stay current",
    description: "Pages update when the code they describe changes.",
    icon: <FileText className="size-4" />,
    header: (
      <Skeleton className="items-center justify-center gap-3 p-4">
        {[-8, 0, 8].map((r, i) => (
          <span key={i} className="h-20 w-14 rounded-lg border border-border bg-card shadow-sm transition-transform duration-500 group-hover:rotate-0" style={{ transform: `rotate(${r}deg)` }} />
        ))}
      </Skeleton>
    ),
  },
  {
    title: "Edge network in 32 regions",
    description: "Pages load in under 80 ms for most visitors on earth.",
    icon: <Globe2 className="size-4" />,
    header: (
      <Skeleton className="items-center justify-center">
        <span className="relative size-20 rounded-full border border-border bg-card">
          <span className="absolute inset-3 rounded-full border border-dashed border-foreground/20 transition-transform duration-700 group-hover:rotate-90" />
          <span className="absolute top-2 left-1/2 size-2.5 rounded-full bg-primary" />
          <span className="absolute right-3 bottom-4 size-2 rounded-full bg-primary/60" />
        </span>
      </Skeleton>
    ),
  },
];

/**
 * A bento grid of tiles with mixed spans. Each tile has a header visual, a title and a
 * description, and tilts slightly on hover. Collapses to one column on small screens.
 */
export default function SkewedBentoShowcase({
  title = "Everything your team needs",
  subtitle = "One workspace for writing, shipping and measuring.",
  tiles = DEFAULT_TILES,
  className,
}: SkewedBentoShowcaseProps) {
  return (
    <section className={cn("mx-auto w-full max-w-5xl px-4 py-12", className)} aria-label={title}>
      {(title || subtitle) && (
        <header className="mb-8 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
        </header>
      )}
      <ul className="grid auto-rows-[18rem] grid-cols-1 gap-4 md:grid-cols-3">
        {tiles.map((t) => {
          const body = (
            <>
              <div className="min-h-0 flex-1">{t.header}</div>
              <div className="transition-transform duration-300 group-hover:translate-x-1.5">
                <div className="flex items-center gap-2 text-muted-foreground">{t.icon}</div>
                <h3 className="mt-2 font-semibold text-card-foreground">{t.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
              </div>
            </>
          );
          const shell =
            "group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-300 outline-none hover:-translate-y-1 hover:-skew-y-1 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:transform-none";
          return (
            <li key={t.title} className={cn("min-w-0", t.className)}>
              {t.href ? (
                <a href={t.href} className={shell}>
                  {body}
                </a>
              ) : (
                <article tabIndex={0} className={shell}>
                  {body}
                </article>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
