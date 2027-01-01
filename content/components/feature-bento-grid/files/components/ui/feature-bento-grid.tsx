"use client";

import { useEffect, useState } from "react";
import { Gauge, Layers, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

function LiveBars() {
  return (
    <div className="flex h-24 items-end gap-1.5">
      {[40, 65, 35, 80, 55, 95, 70, 85].map((h, i) => (
        <span
          key={i}
          className="fbg-bar w-full rounded-t-md bg-gradient-to-t from-foreground/15 to-foreground/60"
          style={{ height: `${h}%`, animationDelay: `${i * 120}ms` }}
        />
      ))}
    </div>
  );
}

function TypingLine() {
  const text = "npm i motion lucide-react";
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setN((v) => (v >= text.length + 12 ? 0 : v + 1)), 90);
    return () => window.clearInterval(id);
  }, [text.length]);
  return (
    <div className="rounded-lg border bg-background/70 px-3 py-2 font-mono text-xs">
      <span className="text-muted-foreground">$ </span>
      {text.slice(0, n)}
      <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-foreground" />
    </div>
  );
}

function Shield() {
  return (
    <div className="relative mx-auto flex size-24 items-center justify-center">
      <span className="fbg-ping absolute inset-0 rounded-full border border-emerald-500/40" />
      <span className="fbg-ping absolute inset-0 rounded-full border border-emerald-500/40 [animation-delay:1s]" />
      <ShieldCheck className="size-10 text-emerald-500" strokeWidth={1.5} />
    </div>
  );
}

export interface BentoFeature {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  visual?: React.ReactNode;
  className?: string;
}

const DEFAULT_FEATURES: BentoFeature[] = [
  {
    title: "Real-time analytics",
    description: "Watch every metric update the moment it changes, no refresh needed.",
    icon: Gauge,
    visual: <LiveBars />,
    className: "md:col-span-2",
  },
  {
    title: "Secure by default",
    description: "Encryption at rest and in transit, with audit logs for every action.",
    icon: ShieldCheck,
    visual: <Shield />,
  },
  {
    title: "One command setup",
    description: "Add a component in seconds and own the code from day one.",
    icon: Zap,
    visual: <TypingLine />,
  },
  {
    title: "Composable layers",
    description: "Stack primitives into bigger blocks without fighting the styles.",
    icon: Layers,
    className: "md:col-span-2",
    visual: (
      <div className="relative h-24">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="absolute inset-x-6 h-12 rounded-xl border bg-background/80 shadow-sm transition-transform duration-500 group-hover:translate-y-[var(--y)]"
            style={{ top: i * 14, ["--y" as string]: `${(i - 1) * 10}px`, opacity: 1 - i * 0.2 }}
          />
        ))}
      </div>
    ),
  },
];

export function FeatureBentoGrid({
  eyebrow = "Features",
  title = "Everything you need to ship faster",
  features = DEFAULT_FEATURES,
  className,
}: {
  eyebrow?: string;
  title?: string;
  features?: BentoFeature[];
  className?: string;
}) {
  return (
    <section className={cn("mx-auto w-full max-w-5xl px-4 py-12", className)}>
      <style>{`
        @keyframes fbg-bar { 0%,100% { transform: scaleY(1) } 50% { transform: scaleY(.55) } }
        @keyframes fbg-ping { 0% { transform: scale(.6); opacity: 1 } 100% { transform: scale(1.4); opacity: 0 } }
        .fbg-bar { transform-origin: bottom; animation: fbg-bar 2.4s ease-in-out infinite }
        .fbg-ping { animation: fbg-ping 2s cubic-bezier(0,0,.2,1) infinite }
        @media (prefers-reduced-motion: reduce) { .fbg-bar, .fbg-ping { animation: none } }
      `}</style>
      <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        <Sparkles className="size-4" /> {eyebrow}
      </p>
      <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {features.map((f) => (
          <article
            key={f.title}
            className={cn(
              "group flex flex-col justify-between gap-6 rounded-2xl border bg-card p-6 transition-shadow hover:shadow-lg",
              f.className,
            )}
          >
            {f.visual && <div>{f.visual}</div>}
            <div>
              <f.icon className="size-5 text-muted-foreground" />
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default FeatureBentoGrid;
