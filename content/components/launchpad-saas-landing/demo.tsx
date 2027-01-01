"use client";

import LaunchpadSaasLanding from "@/components/ui/launchpad-saas-landing";

export default function Demo() {
  return (
    <LaunchpadSaasLanding
      config={{
        brand: "Northwind",
        headline: "Plan, ship and measure",
        highlight: "in one calm workspace",
        heroImage: { src: "https://picsum.photos/seed/workspace/1600/1000", alt: "Northwind roadmap view with sprint columns" },
      }}
    />
  );
}
