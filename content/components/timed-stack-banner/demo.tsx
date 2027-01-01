"use client";

import TimedStackBanner, { useBanner } from "@/components/ui/timed-stack-banner";

function Controls() {
  const { banner } = useBanner();
  const btn =
    "inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Workspace · Northwind Labs</p>
      <h3 className="mt-1 text-lg font-semibold">Release settings</h3>
      <p className="mt-1 text-sm text-muted-foreground">Try each action. Hover a banner to pause its timer, press Esc to close the newest.</p>
      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        <button
          type="button"
          className={btn}
          onClick={() =>
            banner({ variant: "success", title: "v2.8.1 published", description: "Rolled out to 100% of users in 42 seconds." })
          }
        >
          Publish
        </button>
        <button
          type="button"
          className={btn}
          onClick={() =>
            banner({
              variant: "error",
              title: "Build #1842 failed",
              description: "3 type errors in checkout/summary.tsx.",
              action: { label: "View logs", onClick: () => {} },
            })
          }
        >
          Rebuild
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => banner({ variant: "info", title: "Maintenance tonight", description: "Database upgrade from 01:00 to 01:20 UTC." })}
        >
          Notify
        </button>
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <TimedStackBanner
      className="min-h-[520px]"
      initial={[
        { variant: "success", title: "Invoice INV-2031 paid", description: "$1,240.00 received from Halcyon Studio.", duration: 12000 },
        { variant: "info", title: "2 teammates joined", description: "Priya Raman and Owen Diaz accepted your invite.", duration: 16000 },
      ]}
    >
      <div className="flex min-h-[520px] items-end px-4 pb-8">
        <Controls />
      </div>
    </TimedStackBanner>
  );
}
