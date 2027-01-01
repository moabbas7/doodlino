"use client";

import SlidingTabPricing from "@/components/ui/sliding-tab-pricing";

export default function Demo() {
  return (
    <SlidingTabPricing
      eyebrow="Plans for every inbox"
      title="Support that scales with your customers"
      subtitle="Shared inbox, live chat and a help centre in one place. Try any paid plan free for 14 days."
      plans={[
        {
          name: "Solo",
          description: "One person answering a few dozen tickets a week.",
          monthly: 0,
          yearly: 0,
          features: ["1 seat", "Shared inbox", "Email channel", "7-day history"],
          missing: ["Live chat widget", "Automations", "Reporting"],
          cta: "Get started",
          note: "Free forever, no card needed",
        },
        {
          name: "Growth",
          description: "For support teams handling a few thousand chats.",
          monthly: 24,
          yearly: 19,
          features: ["Up to 10 seats", "Email and live chat", "Saved replies", "Rule-based automations", "CSAT surveys"],
          missing: ["Custom roles"],
          highlighted: true,
          cta: "Start free trial",
          note: "Price per seat. Cancel any time",
        },
        {
          name: "Enterprise",
          description: "For global teams with strict security needs.",
          monthly: 59,
          yearly: 47,
          features: ["Unlimited seats", "All channels incl. WhatsApp", "SSO, SCIM and audit log", "Custom roles", "Dedicated success manager"],
          cta: "Book a demo",
          note: "Price per seat, billed annually",
        },
      ]}
    />
  );
}
