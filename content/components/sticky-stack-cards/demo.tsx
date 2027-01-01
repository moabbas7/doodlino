"use client";

import StickyStackCards from "@/components/ui/sticky-stack-cards";

const img = (s: string) => `https://picsum.photos/seed/dd-stack-${s}/800/800`;
const btn = (l: string) => <a href="#" className="inline-flex h-10 items-center rounded-full bg-black px-5 text-sm font-medium text-white">{l}</a>;

export default function Demo() {
  return (
    <div className="w-full py-10 text-neutral-900">
      <p className="mb-6 text-center text-sm text-muted-foreground">Scroll to stack the cards</p>
      <StickyStackCards
        cards={[
          { title: "Brand identity", description: "Logos, colour and type systems that hold up from favicon to billboard.", image: img("brand"), imageAlt: "Brand colour swatches", tone: "#fde68a", action: btn("See brand work") },
          { title: "Product design", description: "Interfaces people understand on the first try, tested with real users.", image: img("product"), imageAlt: "App screens on a desk", tone: "#bae6fd", action: btn("See product work") },
          { title: "Websites", description: "Fast, accessible sites your team can edit without calling us.", image: img("web"), imageAlt: "A laptop with a website", tone: "#bbf7d0", action: btn("See websites") },
          { title: "Motion", description: "Animation that explains, from product tours to launch films.", image: img("motion"), imageAlt: "A blurred moving light", tone: "#fbcfe8", action: btn("See motion work") },
        ]}
      />
      <div className="h-40" />
    </div>
  );
}
