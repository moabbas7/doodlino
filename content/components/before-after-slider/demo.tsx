"use client";

import BeforeAfterSlider from "@/components/ui/before-after-slider";

export default function Demo() {
  return (
    <div className="w-full px-4">
      <BeforeAfterSlider className="mx-auto" beforeLabel="Original" afterLabel="Graded" />
    </div>
  );
}
