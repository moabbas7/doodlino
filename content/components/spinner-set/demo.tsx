"use client";

import Spinner, { type SpinnerVariant } from "@/components/ui/spinner-set";

const VARIANTS: SpinnerVariant[] = ["ring", "dots", "bars", "orbit", "pulse"];

export default function Demo() {
  return (
    <div className="grid grid-cols-3 gap-6 sm:grid-cols-5">
      {VARIANTS.map((v, i) => (
        <div key={v} className="flex flex-col items-center gap-3">
          <div className="flex size-20 items-center justify-center rounded-2xl border bg-card">
            <Spinner variant={v} className={["text-foreground", "text-sky-500", "text-emerald-500", "text-violet-500", "text-rose-500"][i]} />
          </div>
          <span className="text-xs text-muted-foreground capitalize">{v}</span>
        </div>
      ))}
    </div>
  );
}
