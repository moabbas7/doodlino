"use client";

import PricingToggleTable from "@/components/ui/pricing-toggle-table";

const FEATURES = ["Unlimited pages", "Custom domain", "Analytics", "Team members", "Priority support", "SSO & audit log"];

export default function Demo() {
  return (
    <div className="w-full py-10">
      <PricingToggleTable
        allFeatures={FEATURES}
        tiers={[
          { name: "Hobby", description: "For personal projects.", monthly: 0, yearly: 0, features: FEATURES.slice(0, 2), cta: "Start free" },
          { name: "Pro", description: "For growing products.", monthly: 24, yearly: 19, features: FEATURES.slice(0, 5), cta: "Start 14-day trial", highlighted: true },
          { name: "Business", description: "For larger teams.", monthly: 59, yearly: 49, features: FEATURES, cta: "Contact sales" },
        ]}
      />
    </div>
  );
}
