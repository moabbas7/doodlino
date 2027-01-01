"use client";

import FeatureComparePricing from "@/components/ui/feature-compare-pricing";

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-5xl p-6">
      <FeatureComparePricing
        plans={[
          { name: "Starter", description: "For one person trying things out.", monthly: 0, yearly: 0, cta: { label: "Start free", href: "#starter" } },
          { name: "Team", description: "For small teams shipping every week.", monthly: 24, yearly: 19, cta: { label: "Try Team", href: "#team" }, featured: true },
          { name: "Business", description: "For companies with many teams.", monthly: 59, yearly: 47, cta: { label: "Talk to sales", href: "#business" } },
        ]}
        groups={[
          {
            title: "Basics",
            features: [
              { label: "Projects", values: ["3", "Unlimited", "Unlimited"] },
              { label: "Team members", values: ["1", "Up to 20", "Unlimited"] },
              { label: "Storage", values: ["2 GB", "100 GB", "1 TB"] },
            ],
          },
          {
            title: "Work together",
            features: [
              { label: "Comments and mentions", values: [true, true, true] },
              { label: "Guest access", values: [false, true, true] },
              { label: "Shared templates", values: [false, true, true] },
            ],
          },
          {
            title: "Security",
            features: [
              { label: "Two-step sign-in", values: [true, true, true] },
              { label: "Single sign-on", values: [false, false, true] },
              { label: "Audit log", values: [false, "30 days", "1 year"] },
            ],
          },
        ]}
      />
    </div>
  );
}
