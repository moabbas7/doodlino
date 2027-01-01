"use client";

import SlideProjectorCarousel from "@/components/ui/slide-projector-carousel";

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=1200&h=800&q=80&auto=format&fit=crop`;

export default function Demo() {
  return (
    <SlideProjectorCarousel
      label="Slides from a long summer"
      className="min-h-screen justify-center"
      slides={[
        { image: photo("1516483638261-f4dbaf036963"), alt: "Colourful houses on a cliff above the sea", title: "First evening", note: "We missed the bus and walked. Best mistake of the year." },
        { image: photo("1501785888041-af3ef285b470"), alt: "Turquoise lake between mountains", title: "The cold lake", note: "Three of us said they would swim. One of us did." },
        { image: photo("1533105079780-92b9be482077"), alt: "White walls and blue doors by the sea", title: "Room with two chairs", note: "The door never closed, and never had to." },
        { image: photo("1476610182048-b716b8518aae"), alt: "Waterfall in a green valley", title: "Louder than it looks" },
        { image: photo("1501594907352-04cda38ebc29"), alt: "Red suspension bridge above the sea", title: "Fog lifted at noon", note: "Eleven pictures of grey, then this one." },
        { image: photo("1507525428034-b723cf961d3e"), alt: "Turquoise water on an empty beach", title: "Last day", note: "Sand in everything until November." },
      ]}
    />
  );
}
