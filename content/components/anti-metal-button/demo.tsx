"use client";

import { AntiMetalButton } from "@/components/ui/anti-metal-button";

export default function AntiMetalButtonDemo() {
  return (
    <div className="flex min-h-[300px] w-full flex-col items-center justify-center gap-6">
      {/* Default */}
      <AntiMetalButton />
      <AntiMetalButton
        label="Get started"
        accentFrom="#b8ff6a"
        accentTo="#a3ff3c"
      />
    </div>
  );
}
