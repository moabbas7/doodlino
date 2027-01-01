"use client";

import CaseStudyCarousel from "@/components/ui/case-study-carousel";

export default function Demo() {
  return (
    <CaseStudyCarousel
      eyebrow="Selected work"
      title="Stories from teams we have built with"
      description="Five launches from the last year, from freight to fresh produce. Open any card for the details."
      items={[
        {
          src: "https://picsum.photos/seed/harbor/900/1200",
          alt: "Container port at dusk",
          title: "Cutting freight booking time from days to minutes",
          summary: "How Tideline rebuilt its quoting flow and moved 40,000 shippers onto self-serve booking in one quarter.",
          tag: "Logistics",
          metric: "-82% booking time",
          href: "#tideline",
        },
        {
          src: "https://picsum.photos/seed/clinic/900/1200",
          alt: "Bright modern clinic hallway",
          title: "A patient portal people actually finish",
          summary: "Meridian Health redesigned intake around plain language and saw completion jump across every age group.",
          tag: "Healthcare",
          metric: "+64% completion",
          href: "#meridian",
        },
        {
          src: "https://picsum.photos/seed/studio/900/1200",
          alt: "Design studio desk with sketches",
          title: "One design system for nine product teams",
          summary: "Fieldnote unified 1,200 screens into a single token-driven library and shipped dark mode in two weeks.",
          tag: "SaaS",
          metric: "9 teams aligned",
          href: "#fieldnote",
        },
        {
          src: "https://picsum.photos/seed/orchard/900/1200",
          alt: "Rows of fruit trees in morning light",
          title: "Traceable produce from orchard to shelf",
          summary: "Greenrow gave grocers a live view of every crate, cutting spoilage claims by more than half.",
          tag: "Retail",
          metric: "-57% spoilage",
          href: "#greenrow",
        },
        {
          src: "https://picsum.photos/seed/turbine/900/1200",
          alt: "Wind turbines on a hill",
          title: "Forecasting wind output a day ahead",
          summary: "Northgust paired weather models with turbine telemetry to sell power with far tighter margins.",
          tag: "Energy",
          metric: "93% accuracy",
          href: "#northgust",
        },
      ]}
    />
  );
}
