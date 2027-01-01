"use client";

import { ArrowRight } from "lucide-react";
import OrbitShimmerButton from "@/components/ui/orbit-shimmer-button";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 p-10">
      <OrbitShimmerButton>
        Get early access <ArrowRight className="size-4" aria-hidden="true" />
      </OrbitShimmerButton>
      <OrbitShimmerButton background="#1e1b4b" shimmerColor="#a5b4fc" duration={2}>Start free trial</OrbitShimmerButton>
      <OrbitShimmerButton background="#052e16" shimmerColor="#86efac" duration={4} edge={2}>Book a demo</OrbitShimmerButton>
    </div>
  );
}
