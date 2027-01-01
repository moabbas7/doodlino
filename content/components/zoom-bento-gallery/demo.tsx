"use client";

import ZoomBentoGallery, { type BentoPhoto } from "@/components/ui/zoom-bento-gallery";

const photo = (id: string, p: Omit<BentoPhoto, "id" | "src" | "thumb">): BentoPhoto => ({
  id,
  src: `https://images.unsplash.com/photo-${id}?w=1200&q=80&auto=format&fit=crop`,
  thumb: `https://images.unsplash.com/photo-${id}?w=160&h=120&q=70&auto=format&fit=crop`,
  ...p,
});

const photos = [
  photo("1493976040374-85c8e12f0c0e", { alt: "Old wooden street with a pagoda at dusk", title: "Yasaka at closing time", place: "Kyoto, Japan", size: "big" }),
  photo("1533105079780-92b9be482077", { alt: "White walls and flowers above a blue bay", title: "The long way down", place: "Santorini, Greece", size: "tall" }),
  photo("1523906834658-6e24ef2386f9", { alt: "Stone bridge over a canal", title: "Rialto, early", place: "Venice, Italy" }),
  photo("1501594907352-04cda38ebc29", { alt: "Red suspension bridge over the sea", title: "Before the fog", place: "San Francisco, USA" }),
  photo("1516483638261-f4dbaf036963", { alt: "Colourful houses on a cliff", title: "Manarola from the path", place: "Liguria, Italy" }),
  photo("1499856871958-5b9627545d1a", { alt: "Lamps on a bridge in the evening", title: "Lamps on", place: "Paris, France", size: "wide" }),
  photo("1493246507139-91e8fad9978e", { alt: "Mountain lake under pink clouds", title: "Ten valleys, one lake", place: "Alberta, Canada" }),
];

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-5xl p-3 sm:p-8">
      <ZoomBentoGallery photos={photos} />
    </div>
  );
}
