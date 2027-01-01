"use client";

import LoopingCardSlider from "@/components/ui/looping-card-slider";

export default function Demo() {
  return (
    <LoopingCardSlider
      title="New in the studio collection"
      description="Handmade pieces from twelve independent makers. Drag, use the arrow keys or sit back and watch."
      slides={[
        { id: "vase", image: "https://picsum.photos/seed/ceramicvase/900/640", title: "Tidewater Vase", subtitle: "Wheel-thrown stoneware, ash glaze", tag: "Ceramics", meta: "$148 · ships in 3 days" },
        { id: "chair", image: "https://picsum.photos/seed/oakchair/900/640", title: "Hollis Lounge Chair", subtitle: "Solid white oak and wool bouclé", tag: "Furniture", meta: "$1,240 · made to order" },
        { id: "lamp", image: "https://picsum.photos/seed/paperlamp/900/640", title: "Lantern No. 4", subtitle: "Mulberry paper over a bamboo frame", tag: "Lighting", meta: "$210 · in stock" },
        { id: "throw", image: "https://picsum.photos/seed/woolthrow/900/640", title: "Fell Throw", subtitle: "Undyed Shetland wool, 130 × 180 cm", tag: "Textiles", meta: "$186 · in stock" },
        { id: "bowls", image: "https://picsum.photos/seed/woodbowls/900/640", title: "Turned Walnut Bowls", subtitle: "Set of three, food-safe oil finish", tag: "Kitchen", meta: "$96 · ships tomorrow" },
        { id: "print", image: "https://picsum.photos/seed/risoprint/900/640", title: "Coastline Riso Print", subtitle: "Two-colour, signed edition of 50", tag: "Prints", meta: "$64 · 12 left" },
      ]}
    />
  );
}
