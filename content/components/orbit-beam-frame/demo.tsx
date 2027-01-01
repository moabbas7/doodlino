"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import OrbitBeamFrame from "@/components/ui/orbit-beam-frame";

export default function Demo() {
  return (
    <div className="grid w-full max-w-3xl gap-6 p-6 sm:grid-cols-2">
      <OrbitBeamFrame color="var(--chart-2)" innerClassName="grid gap-4 p-6">
        <span className="grid size-10 place-items-center rounded-xl bg-muted"><Sparkles className="size-5" aria-hidden="true" /></span>
        <div className="grid gap-1.5">
          <h3 className="text-lg font-semibold tracking-tight">Pro plan</h3>
          <p className="text-sm text-muted-foreground">Unlimited projects, preview links for every branch and priority support.</p>
        </div>
        <p className="text-3xl font-semibold tabular-nums">$24<span className="text-sm font-normal text-muted-foreground"> / month</span></p>
        <button type="button" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          Start free trial <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </OrbitBeamFrame>
      <div className="grid content-start gap-6">
        <OrbitBeamFrame beams={2} duration={8} length={0.12} radius={14} innerClassName="p-5">
          <p className="text-sm font-medium">Two beams, slower lap</p>
          <p className="mt-1 text-sm text-muted-foreground">Good for a featured row in a list.</p>
        </OrbitBeamFrame>
        <OrbitBeamFrame beams={3} duration={4} length={0.08} radius={999} width={1} innerClassName="px-5 py-2.5 text-center text-sm font-medium">
          New: branch previews are live
        </OrbitBeamFrame>
      </div>
    </div>
  );
}
