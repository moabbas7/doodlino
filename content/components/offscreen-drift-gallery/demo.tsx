"use client";

import OffscreenDriftGallery from "@/components/ui/offscreen-drift-gallery";

export default function Demo() {
  return (
    <OffscreenDriftGallery
      eyebrow="Northbound Studio / Portfolio"
      title="Interiors we finished this year"
      description="From a timber cabin in Norway to a loft above a Lisbon bakery. Tap any frame to see it full size."
      images={[
        { src: "https://picsum.photos/seed/cabin/900/1100", alt: "Warm timber cabin interior with a fireplace", title: "Fjord Cabin", caption: "Ålesund · 2024" },
        { src: "https://picsum.photos/seed/loft/900/1100", alt: "Bright loft with tall windows", title: "Bakery Loft", caption: "Lisbon · 2024" },
        { src: "https://picsum.photos/seed/kitchen/900/1100", alt: "Minimal kitchen with stone counters", title: "Stone Kitchen", caption: "Porto · 2024" },
        { src: "https://picsum.photos/seed/reading/900/1100", alt: "Reading corner with a linen armchair", title: "Reading Nook", caption: "Copenhagen · 2024" },
        { src: "https://picsum.photos/seed/atelier/900/1100", alt: "Artist atelier with high ceilings", title: "Painter's Atelier", caption: "Ghent · 2024" },
        { src: "https://picsum.photos/seed/garden/900/1100", alt: "Courtyard garden with olive trees", title: "Olive Courtyard", caption: "Seville · 2024" },
      ]}
    />
  );
}
