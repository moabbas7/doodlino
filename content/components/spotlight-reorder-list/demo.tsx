"use client";

import SpotlightReorderList from "@/components/ui/spotlight-reorder-list";

export default function Demo() {
  return (
    <SpotlightReorderList
      heading="Selected work"
      eyebrow="Studio Fernwood · 2023 to 2025"
      items={[
        { id: "halcyon", title: "Halcyon Rebrand", client: "Halcyon Audio", discipline: "Identity", year: "2025", image: "https://picsum.photos/seed/halcyon/640/440" },
        { id: "tidewater", title: "Tidewater Field Guide", client: "Tidewater Trust", discipline: "Editorial", year: "2025", image: "https://picsum.photos/seed/tidewater/640/440" },
        { id: "northbound", title: "Northbound Checkout", client: "Northbound Supply", discipline: "Product", year: "2024", image: "https://picsum.photos/seed/northbound/640/440" },
        { id: "lumen", title: "Lumen Night Market", client: "City of Ostra", discipline: "Campaign", year: "2024", image: "https://picsum.photos/seed/lumenmarket/640/440" },
        { id: "verdant", title: "Verdant Packaging", client: "Verdant Teas", discipline: "Packaging", year: "2023", image: "https://picsum.photos/seed/verdanttea/640/440" },
      ]}
    />
  );
}
