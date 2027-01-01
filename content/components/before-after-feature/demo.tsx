"use client";

import BeforeAfterFeature from "@/components/ui/before-after-feature";

export default function Demo() {
  return (
    <BeforeAfterFeature
      eyebrow="Lumen Grade 2.0"
      title="One click from flat to finished"
      description="Drop in a RAW or log shot and Lumen balances exposure, recovers blown highlights and brings the colour back in about 1.2 seconds. Drag the divider to compare."
      points={[
        "Recovers up to 3 stops of highlight detail",
        "Keeps skin tones natural across every frame",
        "Exports a reusable .cube LUT in one click",
      ]}
      initial={42}
    />
  );
}
