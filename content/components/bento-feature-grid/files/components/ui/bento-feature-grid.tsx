import { Activity, Fingerprint, Gauge, GitBranch, Globe2, type LucideIcon, ShieldCheck, Workflow } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BentoFeature {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Optional large figure shown on wide cards, e.g. "99.99%". */
  stat?: string;
  statLabel?: string;
  /** Wide cards span two columns on large screens. */
  wide?: boolean;
}

export interface BentoFeatureGridProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  features?: BentoFeature[];
  className?: string;
}

const DEFAULT_FEATURES: BentoFeature[] = [
  {
    icon: Gauge,
    title: "Edge-fast by default",
    description: "Every request is served from the region closest to your user, with smart caching that invalidates itself on deploy.",
    stat: "38 ms",
    statLabel: "median global response",
    wide: true,
  },
  {
    icon: ShieldCheck,
    title: "Secure from day one",
    description: "SOC 2 Type II, encrypted secrets and automatic TLS on every domain you add.",
  },
  {
    icon: GitBranch,
    title: "Preview every branch",
    description: "Each pull request gets its own live URL, so reviewers click instead of guessing.",
  },
  {
    icon: Workflow,
    title: "Pipelines you can read",
    description: "Builds, tests and rollouts described in one short file, versioned with your code.",
  },
  {
    icon: Globe2,
    title: "34 regions",
    description: "Pin data to the EU, the US or Asia to meet residency rules without a second account.",
  },
  {
    icon: Activity,
    title: "Built-in observability",
    description: "Traces, logs and Core Web Vitals in one timeline, with alerts that link straight to the commit that caused them.",
    stat: "99.99%",
    statLabel: "uptime over the last 12 months",
    wide: true,
  },
  {
    icon: Fingerprint,
    title: "SSO and audit log",
    description: "SAML, SCIM and a searchable record of every change, ready for your security review.",
  },
];

/** A features section laid out as a bento grid: icon, title and copy per card, with wide cards for headline numbers. */
export default function BentoFeatureGrid({
  eyebrow = "Platform",
  title = "Everything your team needs to ship with confidence",
  subtitle = "From the first commit to millions of requests a day, the tooling scales with you and stays out of your way.",
  features = DEFAULT_FEATURES,
  className,
}: BentoFeatureGridProps) {
  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20", className)} aria-labelledby="bento-features-title">
      <div className="mx-auto max-w-2xl text-center">
        {eyebrow && (
          <p className="inline-flex items-center rounded-full border bg-muted/60 px-3 py-1 text-xs font-medium tracking-wide text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h2 id="bento-features-title" className="mt-4 text-[clamp(1.8rem,3.6vw,2.6rem)] leading-tight font-semibold tracking-tight text-balance">
          {title}
        </h2>
        <p className="mt-4 text-pretty text-muted-foreground">{subtitle}</p>
      </div>

      <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <li
              key={f.title}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-3xl border bg-card p-6 text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                f.wide && "sm:col-span-2",
              )}
            >
              <span
                className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full bg-foreground/[0.04] blur-2xl transition-opacity duration-500 group-hover:opacity-100 sm:opacity-60"
                aria-hidden
              />
              <div className={cn("relative flex flex-1 gap-6", f.wide ? "flex-col sm:flex-row sm:items-end sm:justify-between" : "flex-col")}>
                <div className="max-w-md">
                  <span className="grid size-11 place-items-center rounded-2xl border bg-background shadow-xs">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">{f.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{f.description}</p>
                </div>
                {f.wide && f.stat && (
                  <div className="shrink-0 sm:text-right">
                    <p className="text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">{f.stat}</p>
                    {f.statLabel && <p className="mt-1 text-sm text-muted-foreground">{f.statLabel}</p>}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
