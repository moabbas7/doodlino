"use client";

import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";

export default function InteractiveHoverButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <InteractiveHoverButton text="Hover me" />
      <InteractiveHoverButton text="Get started" className="w-40" />
    </div>
  );
}
