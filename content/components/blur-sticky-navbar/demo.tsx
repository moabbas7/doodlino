"use client";

import BlurStickyNavbar from "@/components/ui/blur-sticky-navbar";

const PLANS = [
  { name: "Hobby", price: "$0", note: "For personal projects" },
  { name: "Team", price: "$24", note: "Per seat, billed monthly" },
  { name: "Enterprise", price: "Custom", note: "SSO, SLAs and audit logs" },
];

export default function Demo() {
  return (
    <div className="min-h-[200vh] w-full bg-background">
      <BlurStickyNavbar />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="py-20 text-center sm:py-28">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Pricing</p>
          <h1 className="mx-auto mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl">
            Ship every branch with confidence.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
            Scroll the page to watch the bar turn frosted. Hover Product for the menu, or shrink the window for the mobile drawer.
          </p>
        </section>
        <div className="grid gap-4 pb-24 sm:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.name} className="rounded-2xl border border-border bg-card p-6 text-card-foreground">
              <p className="text-sm font-medium text-muted-foreground">{p.name}</p>
              <p className="mt-2 text-3xl font-semibold">{p.price}</p>
              <p className="mt-1 text-sm text-muted-foreground">{p.note}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-4 pb-24 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-48 rounded-2xl bg-muted" />
          ))}
        </div>
      </main>
    </div>
  );
}
