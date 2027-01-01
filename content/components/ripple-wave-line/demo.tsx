"use client";

import RippleWaveLine from "@/components/ui/ripple-wave-line";

export default function Demo() {
  return (
    <div className="grid w-full max-w-4xl gap-6 px-6 py-12">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Chapter two</p>
      <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Where the work begins</h2>
      <RippleWaveLine strokeWidth={2} />
      <p className="max-w-xl text-muted-foreground">Run the pointer across the line and it bends toward you, then ripples back like a plucked string.</p>
    </div>
  );
}
