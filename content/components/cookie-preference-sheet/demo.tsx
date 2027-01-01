"use client";

import CookiePreferenceSheet from "@/components/ui/cookie-preference-sheet";

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-2xl border border-border bg-background">
      <div className="mx-auto max-w-2xl px-6 py-10">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Journal · 6 min read</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">How we cut our checkout time in half</h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Last spring our checkout took 41 seconds on average. We tracked every field, every redirect and every spinner, then rebuilt the
          flow around three screens. Here is what we learned along the way.
        </p>
        <div className="mt-6 h-40 rounded-xl bg-muted" />
      </div>
      <CookiePreferenceSheet inline storageKey="dd-demo-cookie-consent" />
    </div>
  );
}
