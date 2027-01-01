"use client";

import ScrollMorphHeader from "@/components/ui/scroll-morph-header";

export default function Demo() {
  return (
    <div className="min-h-[220vh] w-full bg-background">
      <ScrollMorphHeader />
      <div className="mx-auto max-w-3xl px-6 pt-24 text-center">
        <h1 className="text-[clamp(2.2rem,5vw,3.75rem)] leading-tight font-semibold tracking-tight">Scroll down a little</h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-muted-foreground">
          The full-width bar folds into a floating, frosted pill. On small screens the menu opens as a drawer.
        </p>
      </div>
      <div className="mx-auto mt-16 grid max-w-5xl gap-4 px-6 sm:grid-cols-3">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="aspect-[4/3] rounded-2xl border bg-gradient-to-br from-muted to-card" />
        ))}
      </div>
    </div>
  );
}
