"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import RainbowButton from "@/components/ui/rainbow-button";

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-8 p-8">
      <RainbowButton size="lg">
        <Sparkles className="size-4" /> Get early access
      </RainbowButton>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <RainbowButton>
          Start building <ArrowRight className="size-4" />
        </RainbowButton>
        <RainbowButton variant="outline">View on GitHub</RainbowButton>
        <RainbowButton size="sm" variant="outline">
          Small
        </RainbowButton>
      </div>
    </div>
  );
}
