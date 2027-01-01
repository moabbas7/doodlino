"use client";

import { useState } from "react";
import DualRangeSlider from "@/components/ui/dual-range-slider";

export default function Demo() {
  const [range, setRange] = useState<[number, number]>([120, 480]);
  return (
    <div className="w-full px-6 pt-8">
      <DualRangeSlider className="mx-auto" label="Price" min={0} max={1000} step={10} value={range} onChange={setRange} format={(v) => `$${v}`} />
    </div>
  );
}
