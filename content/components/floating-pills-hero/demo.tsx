"use client";

import FloatingPillsHero from "@/components/ui/floating-pills-hero";

export default function Demo() {
  return (
    <FloatingPillsHero
      badge="Northwind Studio · Now booking Q1"
      title="Brands that move"
      highlight="before they speak"
      description="We design motion-first identities, product sites and launch films for 40+ venture-backed teams. Two-week sprints, one senior crew, no hand-offs."
      primaryAction={{ label: "Book a discovery call", href: "#" }}
      secondaryAction={{ label: "See the 2025 reel", href: "#" }}
    />
  );
}
