"use client";

import RippleGridBackground from "@/components/ui/ripple-grid-background";

export default function Demo() {
  return (
    <div className="w-full p-4">
      <RippleGridBackground>
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">Click anywhere</p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tighter sm:text-5xl">Make some waves.</h2>
        </div>
      </RippleGridBackground>
    </div>
  );
}
