"use client";

import CtaGlowBanner from "@/components/ui/cta-glow-banner";

export default function Demo() {
  return (
    <div className="w-full px-4">
      <CtaGlowBanner onPrimary={() => alert("Let's go!")} />
    </div>
  );
}
