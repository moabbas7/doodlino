import type { CSSProperties } from "react";
import { Boxes, Cloud, Feather, Hexagon, Layers, Leaf, Orbit, Rocket, Shield, Waves, Zap, Gem, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LogoWallItem {
  /** Brand name, shown as a wordmark next to the mark. */
  name: string;
  /** Mark drawn before the wordmark. */
  icon: LucideIcon;
  /** Brand colour revealed on hover or focus. */
  color: string;
  href?: string;
}

export interface GrayscaleLogoWallProps {
  eyebrow?: string;
  title?: string;
  logos?: LogoWallItem[];
  /** Footnote under the grid. */
  note?: string;
  className?: string;
}

const DEFAULT_LOGOS: LogoWallItem[] = [
  { name: "Northwind", icon: Waves, color: "#0ea5e9", href: "#northwind" },
  { name: "Lumora", icon: Gem, color: "#a855f7", href: "#lumora" },
  { name: "Fernway", icon: Leaf, color: "#22c55e", href: "#fernway" },
  { name: "Voltline", icon: Zap, color: "#f59e0b", href: "#voltline" },
  { name: "Stratus", icon: Cloud, color: "#3b82f6", href: "#stratus" },
  { name: "Hexa Labs", icon: Hexagon, color: "#ef4444", href: "#hexa" },
  { name: "Orbital", icon: Orbit, color: "#6366f1", href: "#orbital" },
  { name: "Quillio", icon: Feather, color: "#14b8a6", href: "#quillio" },
  { name: "Stackwise", icon: Layers, color: "#f97316", href: "#stackwise" },
  { name: "Aegis", icon: Shield, color: "#10b981", href: "#aegis" },
  { name: "Launchpad", icon: Rocket, color: "#ec4899", href: "#launchpad" },
  { name: "Cubeform", icon: Boxes, color: "#8b5cf6", href: "#cubeform" },
];

function Logo({ logo }: { logo: LogoWallItem }) {
  const Icon = logo.icon;
  const inner = (
    <>
      <Icon
        aria-hidden
        className="size-6 shrink-0 text-muted-foreground transition-colors duration-300 group-hover:text-[var(--brand)] group-focus-visible:text-[var(--brand)] motion-reduce:transition-none"
        strokeWidth={2.2}
      />
      <span className="truncate text-base font-semibold tracking-tight text-muted-foreground transition-colors duration-300 group-hover:text-foreground group-focus-visible:text-foreground motion-reduce:transition-none sm:text-lg">
        {logo.name}
      </span>
    </>
  );
  const cls =
    "group flex h-20 items-center justify-center gap-2.5 rounded-xl px-4 opacity-70 grayscale transition-[opacity,filter,background-color] duration-300 hover:bg-muted/60 hover:opacity-100 hover:grayscale-0 focus-visible:bg-muted/60 focus-visible:opacity-100 focus-visible:grayscale-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none sm:h-24";
  const style = { "--brand": logo.color } as CSSProperties;
  return logo.href ? (
    <a href={logo.href} className={cls} style={style} aria-label={`${logo.name} customer story`}>
      {inner}
    </a>
  ) : (
    <div className={cls} style={style} tabIndex={0} aria-label={logo.name}>
      {inner}
    </div>
  );
}

/** A responsive wall of customer logos: muted and grayscale at rest, in full brand colour on hover or focus. */
export default function GrayscaleLogoWall({
  eyebrow = "Trusted by product teams",
  title = "Powering 4,000+ companies, from seed-stage to public",
  logos = DEFAULT_LOGOS,
  note = "Hover a logo to read how they ship with us.",
  className,
}: GrayscaleLogoWallProps) {
  return (
    <section className={cn("w-full bg-background px-4 py-16 text-foreground sm:px-6 sm:py-20", className)} aria-labelledby="logo-wall-title">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{eyebrow}</p>
          <h2 id="logo-wall-title" className="mt-3 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
            {title}
          </h2>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3 lg:grid-cols-4">
          {logos.map((logo) => (
            <li key={logo.name} className="bg-card p-1.5">
              <Logo logo={logo} />
            </li>
          ))}
        </ul>
        {note && <p className="mt-6 text-center text-sm text-muted-foreground">{note}</p>}
      </div>
    </section>
  );
}
