"use client";

import TiltCard from "@/components/ui/tilt-card";

export default function Demo() {
  return (
    <TiltCard className="w-80">
      <div className="aspect-[4/3] bg-[linear-gradient(135deg,#6366f1,#22d3ee_55%,#a3e635)]" />
      <div className="p-5">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Collection</p>
        <h3 className="mt-1 text-lg font-semibold">Spring drop 2026</h3>
        <p className="mt-1 text-sm text-muted-foreground">Move your cursor over the card to tilt it.</p>
      </div>
    </TiltCard>
  );
}
