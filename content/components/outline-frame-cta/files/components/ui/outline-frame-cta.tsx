import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CtaAction {
  label: string;
  href: string;
}

export interface OutlineFrameCtaProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  primary: CtaAction;
  secondary?: CtaAction;
  className?: string;
}

function Corner({ className }: { className: string }) {
  return <span aria-hidden="true" className={cn("absolute size-2.5 border-foreground", className)} />;
}

/**
 * A call to action set inside a thin outlined rectangle with marked corners and a faint grid,
 * like a frame on a drawing board. One or two buttons; works as a server component.
 */
export default function OutlineFrameCta({ eyebrow, title, description, primary, secondary, className }: OutlineFrameCtaProps) {
  return (
    <section className={cn("mx-auto w-full max-w-5xl px-4 py-16", className)}>
      <div className="relative border border-border px-6 py-14 text-center sm:px-12 sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:32px_32px] opacity-50 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]" />
        <Corner className="-left-1.5 -top-1.5 border-l-2 border-t-2" />
        <Corner className="-right-1.5 -top-1.5 border-r-2 border-t-2" />
        <Corner className="-bottom-1.5 -left-1.5 border-b-2 border-l-2" />
        <Corner className="-bottom-1.5 -right-1.5 border-b-2 border-r-2" />
        <div className="relative mx-auto grid max-w-2xl justify-items-center gap-5">
          {eyebrow && <p className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">{eyebrow}</p>}
          <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h2>
          {description && <p className="max-w-xl text-muted-foreground text-pretty sm:text-lg">{description}</p>}
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <a href={primary.href} className="group inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              {primary.label}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            {secondary && (
              <a href={secondary.href} className="inline-flex h-11 items-center rounded-full border border-border bg-background px-6 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                {secondary.label}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
