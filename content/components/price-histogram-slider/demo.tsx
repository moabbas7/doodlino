"use client";

import PriceHistogramSlider from "@/components/ui/price-histogram-slider";

// 214 room prices around two peaks: plain rooms and the ones with a view.
const prices = Array.from({ length: 214 }, (_, i) => {
  const wave = (Math.sin(i * 12.9898) * 43758.5453) % 1;
  const other = (Math.sin(i * 78.233) * 12543.123) % 1;
  return Math.round(Math.max(38, i % 4 ? 145 + (wave + other) * 62 : 305 + (wave + other) * 75));
});

export default function Demo() {
  return (
    <div className="flex min-h-[480px] w-full items-center justify-center p-6">
      <div className="w-full max-w-md">
        <h2 className="mb-6 text-xl font-semibold tracking-tight">Price for one night</h2>
        <PriceHistogramSlider prices={prices} noun="rooms in Porto" defaultValue={[95, 260]} />
      </div>
    </div>
  );
}
