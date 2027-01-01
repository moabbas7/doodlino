"use client";

import PeelCornerProductCard from "@/components/ui/peel-corner-product-card";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-5 p-6 sm:p-10">
      <PeelCornerProductCard
        image={{ src: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&h=1125&q=80&auto=format&fit=crop", alt: "Dark grey floor lamp with a round metal shade" }}
        name="Heron lamp"
        tagline="Floor lamp, graphite"
        price="$148"
        specs={[
          { label: "Height", value: "152 cm" },
          { label: "Light", value: "2700 K, dimmable" },
          { label: "Cable", value: "2.4 m, woven" },
          { label: "Ships", value: "In 2 days" },
        ]}
        action={
          <button type="button" className="h-11 rounded-full bg-[#1c1a14] px-5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c1a14]">
            Add to bag
          </button>
        }
      />
      <p className="text-sm text-muted-foreground">Pull the corner</p>
    </div>
  );
}
