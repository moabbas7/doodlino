"use client";

import SplitFlapText from "@/components/ui/split-flap-text";

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-4 p-6">
      <SplitFlapText />
      <p className="text-sm text-muted-foreground">Flight MC 21 · Lahore → Dubai</p>
    </div>
  );
}
