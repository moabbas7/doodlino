"use client";

import DriftingGridPattern from "@/components/ui/drifting-grid-pattern";

export default function Demo() {
  return (
    <DriftingGridPattern className="flex min-h-[560px] w-full items-center justify-center" contentClassName="w-full">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Ledgerline 4.2 is live
        </span>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Close the books in hours, not weeks
        </h1>
        <p className="mt-5 max-w-lg text-base text-pretty text-muted-foreground sm:text-lg">
          Reconcile 40,000 transactions a minute, match invoices automatically and hand auditors a clean trail.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href="#start"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Start a free month
          </a>
          <a
            href="#demo"
            className="rounded-lg border border-border bg-background/80 px-5 py-2.5 text-sm font-medium backdrop-blur transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Book a walkthrough
          </a>
        </div>
      </div>
    </DriftingGridPattern>
  );
}
