import {
  BarChart3,
  Bot,
  Cloud,
  Fingerprint,
  Gauge,
  GitBranch,
  LifeBuoy,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface HoverFeatureGridProps {
  eyebrow?: string;
  title?: string;
  features?: Feature[];
  className?: string;
}

const DEFAULT_FEATURES: Feature[] = [
  { title: "Built for developers", description: "Typed APIs, a CLI and webhooks for every event you care about.", icon: GitBranch },
  { title: "Fast everywhere", description: "Edge caching puts every response under 50 ms for most of the world.", icon: Gauge },
  { title: "Honest pricing", description: "One flat price per seat. No hidden fees, no surprise invoices.", icon: BarChart3 },
  { title: "99.99% uptime", description: "Multi-region failover keeps you online through the worst days.", icon: Cloud },
  { title: "AI that helps", description: "Summaries, drafts and fixes, right where your team already works.", icon: Bot },
  { title: "Secure by default", description: "SSO, audit logs and encryption at rest come with every plan.", icon: Fingerprint },
  { title: "Real support", description: "Humans who answer in minutes, around the clock, in your language.", icon: LifeBuoy },
  { title: "Delightful details", description: "Small touches that make your product feel considered and calm.", icon: Sparkles },
];

/**
 * A feature grid where the hovered cell lifts out of a hairline grid: its background fills
 * in, an accent bar grows beside the title and the text slides in. Pure CSS, no JavaScript.
 */
export default function HoverFeatureGrid({
  eyebrow = "Why teams switch",
  title = "Everything you need to ship, nothing you don't",
  features = DEFAULT_FEATURES,
  className,
}: HoverFeatureGridProps) {
  return (
    <section className={cn("mx-auto w-full max-w-7xl px-4 py-16", className)}>
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>
        <h2 className="mt-2 text-[clamp(1.8rem,3.6vw,2.6rem)] leading-tight font-semibold tracking-tight text-balance">{title}</h2>
      </div>
      <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ title, description, icon: Icon }, i) => (
          <li
            key={title}
            tabIndex={0}
            className="group/f relative flex flex-col bg-background py-10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/f:opacity-100 group-focus-visible/f:opacity-100",
                i < 4 ? "bg-gradient-to-t" : "bg-gradient-to-b",
                "from-muted to-transparent",
              )}
            />
            <Icon className="relative z-10 mx-8 mb-4 size-6 text-muted-foreground transition-colors group-hover/f:text-foreground" aria-hidden />
            <div className="relative z-10 mb-2 px-8 text-lg font-semibold">
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 h-6 w-1 origin-center rounded-r-full bg-border transition-all duration-300 group-hover/f:h-8 group-hover/f:bg-foreground group-focus-visible/f:h-8 group-focus-visible/f:bg-foreground"
              />
              <span className="inline-block transition-transform duration-300 group-hover/f:translate-x-2 group-focus-visible/f:translate-x-2">
                {title}
              </span>
            </div>
            <p className="relative z-10 max-w-xs px-8 text-sm leading-relaxed text-muted-foreground">{description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
