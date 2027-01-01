"use client";

import { Volume2 } from "lucide-react";
import { useState } from "react";
import ValueBubbleSlider from "@/components/ui/value-bubble-slider";

export default function Demo() {
  const [price, setPrice] = useState([120, 480]);

  return (
    <div className="w-full max-w-md p-6">
      <div className="flex flex-col gap-9 rounded-2xl border border-border bg-card p-6 pt-8 shadow-sm">
        <ValueBubbleSlider
          label="Volume"
          defaultValue={[64]}
          formatValue={(v) => `${v}%`}
          labelAddon={<Volume2 className="size-4" aria-hidden />}
        />
        <ValueBubbleSlider
          label="Nightly price"
          value={price}
          onValueChange={setPrice}
          min={0}
          max={800}
          step={10}
          minStepsBetween={5}
          formatValue={(v) => `$${v}`}
          marks={[
            { value: 0, label: "$0" },
            { value: 200, label: "$200" },
            { value: 400, label: "$400" },
            { value: 600, label: "$600" },
            { value: 800, label: "$800+" },
          ]}
        />
        <ValueBubbleSlider
          label="Playback speed"
          defaultValue={[1.25]}
          min={0.5}
          max={2}
          step={0.25}
          showBubble="always"
          formatValue={(v) => `${v}x`}
          marks={[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((v) => ({ value: v }))}
        />
        <p className="-mt-3 text-xs text-muted-foreground">
          Showing cabins from ${price[0]} to ${price[1]} a night, taxes included.
        </p>
      </div>
    </div>
  );
}
