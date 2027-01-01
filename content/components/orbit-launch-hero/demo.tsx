"use client";

import OrbitLaunchHero from "@/components/ui/orbit-launch-hero";

export default function Demo() {
  return (
    <OrbitLaunchHero
      badge="New: edge functions in 32 regions"
      title="Ship every service from one calm control plane"
      highlight="one calm control plane"
      description="Northwind Deploy runs your APIs, workers and cron jobs side by side. Push a commit, watch it roll out region by region, and roll back in one click if a metric dips."
      primaryCta={{ label: "Start building free", href: "#signup" }}
      secondaryCta={{ label: "Watch the 3-min tour", href: "#tour" }}
      points={["No card required", "SOC 2 Type II", "Free up to 3 projects"]}
    />
  );
}
