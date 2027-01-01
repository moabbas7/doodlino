"use client";

import { Sparkles } from "lucide-react";
import BeamBorderCard from "@/components/ui/beam-border-card";

export default function Demo() {
  return (
    <BeamBorderCard className="w-full max-w-sm">
      <div className="p-6">
        <Sparkles className="size-5 text-indigo-500" />
        <h3 className="mt-4 text-lg font-semibold">Pro plan</h3>
        <p className="mt-1 text-sm text-muted-foreground">A light beam travels around the border to pull the eye here.</p>
        <p className="mt-6 text-3xl font-semibold">
          $24<span className="text-sm font-normal text-muted-foreground"> / month</span>
        </p>
      </div>
    </BeamBorderCard>
  );
}
