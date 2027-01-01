"use client";

import { Sparkles } from "lucide-react";
import ShimmerButton from "@/components/ui/shimmer-button";

export default function Demo() {
  return (
    <ShimmerButton>
      <Sparkles className="size-4" /> Generate with AI
    </ShimmerButton>
  );
}
