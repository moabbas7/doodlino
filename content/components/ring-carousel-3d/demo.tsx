"use client";

import RingCarousel3D from "@/components/ui/ring-carousel-3d";

const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=500&q=75`;

export default function Demo() {
  return (
    <div className="w-full py-6">
      <RingCarousel3D
        slides={[
          { src: u("1506905925346-21bda4d32df4"), alt: "Mountain ridge at sunrise", caption: "Alps" },
          { src: u("1507525428034-b723cf961d3e"), alt: "Turquoise beach", caption: "Coast" },
          { src: u("1469474968028-56623f02e42e"), alt: "Sunlit valley", caption: "Valley" },
          { src: u("1501785888041-af3ef285b470"), alt: "Lake between hills", caption: "Lake" },
          { src: u("1470071459604-3b5ec3a7fe05"), alt: "Misty forest", caption: "Forest" },
          { src: u("1441974231531-c6227db76b6e"), alt: "Path through trees", caption: "Trail" },
          { src: u("1500530855697-b586d89ba3ee"), alt: "Desert road", caption: "Desert" },
          { src: u("1519681393784-d120267933ba"), alt: "Night sky over snow", caption: "Night" },
        ]}
      />
    </div>
  );
}
