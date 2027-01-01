"use client";

import KineticMarqueeHero from "@/components/ui/kinetic-marquee-hero";

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&h=1000&q=75`;

export default function Demo() {
  return (
    <KineticMarqueeHero
      colorways={[
        { name: "Bone", swatch: "#e7e1d3", image: photo("photo-1678884399113-0a2b079a31f5") },
        { name: "Onyx", swatch: "#1b1b1d", image: photo("photo-1636529109797-0749811c4916") },
        { name: "Olive", swatch: "#5d6338", image: photo("photo-1614079290101-0c2181ac8ea3") },
        { name: "Rust", swatch: "#8a3b22", image: photo("photo-1608113562252-b320e7628e17") },
      ]}
    />
  );
}
