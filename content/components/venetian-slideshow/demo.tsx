"use client";

import VenetianSlideshow from "@/components/ui/venetian-slideshow";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

const slides = [
  { src: img("1486718448742-163732cd1544"), alt: "Curved walls of thin orange slats against a blue sky", title: "Built from one kind of board", caption: "Pavilion of 6,000 timber slats" },
  { src: img("1487958449943-2429e8be8625"), alt: "White angular building with a glass pyramid", title: "A corner that leans out", caption: "Concert hall by the lake" },
  { src: img("1431576901776-e539bd916ba2"), alt: "Two towers with golden windows seen from below", title: "Evening, looking up", caption: "Office towers, 48 floors" },
];

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-8">
      <VenetianSlideshow slides={slides} />
    </div>
  );
}
