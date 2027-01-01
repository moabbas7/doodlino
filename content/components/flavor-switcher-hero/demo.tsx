"use client";

import FlavorSwitcherHero from "@/components/ui/flavor-switcher-hero";

export default function Demo() {
  return (
    <FlavorSwitcherHero
      flavors={[
        { name: "Blood Orange", word: "Orange", note: "Bright, bitter and a little bit wild.", price: 2.49, bg: "#f26a2e", can: ["#9a3412", "#f97316", "#fed7aa"], fruit: "#fb923c" },
        { name: "Wild Berry", word: "Berry", note: "Dark fruit, soft fizz, zero sugar.", price: 2.49, bg: "#b8326e", can: ["#6b1239", "#db2777", "#fbcfe8"], fruit: "#f472b6" },
        { name: "Yuzu Lime", word: "Yuzu", note: "Sharp citrus that wakes you right up.", price: 2.69, bg: "#7fb227", can: ["#365314", "#84cc16", "#ecfccb"], fruit: "#bef264" },
        { name: "Cold Brew Cola", word: "Cola", note: "Our cola, with a shot of real coffee.", price: 2.99, bg: "#5a3522", can: ["#2a160c", "#7c4a2d", "#e7c9a9"], fruit: "#c08457" },
      ]}
    />
  );
}
