"use client";

import MidnightGridHero from "@/components/ui/midnight-grid-hero";

export default function Demo() {
  return (
    <MidnightGridHero
      className="w-full rounded-3xl"
      badge="New: live reports"
      title="See every number your team needs,"
      highlight="the moment it changes."
      description="One dashboard for sales, support and stock. Connect your tools in minutes and stop rebuilding the same spreadsheet."
      primary={{ label: "Start for free", href: "#start" }}
      secondary={{ label: "Watch the tour", href: "#tour" }}
      footnote="No card needed. Free for teams of up to 5."
      image={{ src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&q=80", alt: "A dashboard with charts and figures" }}
    />
  );
}
