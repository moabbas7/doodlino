"use client";

import SpotlightHoverCard from "@/components/ui/spotlight-hover-card";
import { ArrowRight, BarChart3, ShieldCheck, Webhook } from "lucide-react";

const cards = [
  {
    icon: BarChart3,
    title: "Live revenue analytics",
    body: "MRR, churn and expansion update every 30 seconds, split by plan and region.",
    stat: "+18.4%",
    statLabel: "net revenue this quarter",
    color: "rgba(99, 102, 241, 0.6)",
    spot: [0.25, 0.2] as [number, number],
  },
  {
    icon: ShieldCheck,
    title: "Fraud screening",
    body: "Every payment is scored before capture. Risky charges are held for review automatically.",
    stat: "0.04%",
    statLabel: "dispute rate across 2.1M charges",
    color: "rgba(16, 185, 129, 0.55)",
    spot: [0.8, 0.85] as [number, number],
  },
  {
    icon: Webhook,
    title: "Signed webhooks",
    body: "Retries with backoff for 72 hours, replay from the dashboard, and HMAC signatures on every event.",
    stat: "99.995%",
    statLabel: "delivery success, last 90 days",
    color: "rgba(244, 114, 182, 0.55)",
    spot: [0.5, 0.05] as [number, number],
  },
];

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12">
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {cards.map(({ icon: Icon, ...c }) => (
          <SpotlightHoverCard key={c.title} as="li" color={c.color} restingSpot={c.spot} className="flex">
            <div className="flex w-full flex-col gap-5 p-6">
              <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-background/70">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="flex-1">
                <h3 className="text-lg font-semibold tracking-tight">{c.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
              </div>
              <div className="border-t border-border pt-4">
                <p className="text-2xl font-semibold tracking-tight tabular-nums">{c.stat}</p>
                <p className="text-xs text-muted-foreground">{c.statLabel}</p>
              </div>
              <a
                href="#learn"
                className="inline-flex w-fit items-center gap-1 rounded-md text-sm font-medium hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Learn more <ArrowRight className="size-3.5" aria-hidden />
              </a>
            </div>
          </SpotlightHoverCard>
        ))}
      </ul>
    </div>
  );
}
