"use client";

import ArcWheelGallery from "@/components/ui/arc-wheel-gallery";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=600&q=80&auto=format&fit=crop`;

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <ArcWheelGallery
        images={[
          { src: img("1501785888041-af3ef285b470"), alt: "Turquoise lake with a rowing boat below rocky mountains", title: "Alpine lake" },
          { src: img("1464822759023-fed622ff2c3b"), alt: "Pine forest in a valley below snowy peaks", title: "Pine valley" },
          { src: img("1476610182048-b716b8518aae"), alt: "Waterfall pouring into a green valley at sunset", title: "Waterfall" },
          { src: img("1501594907352-04cda38ebc29"), alt: "Red suspension bridge over a blue bay", title: "Bay bridge" },
          { src: img("1493976040374-85c8e12f0c0e"), alt: "Old wooden street leading to a pagoda at dusk", title: "Old town" },
          { src: img("1497215728101-856f4ea42174"), alt: "Laptop on a white desk by tall office windows", title: "Window desk" },
        ]}
      />
    </div>
  );
}
