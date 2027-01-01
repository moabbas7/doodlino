"use client";

import TestimonialMarqueeWall from "@/components/ui/testimonial-marquee-wall";

export default function Demo() {
  return (
    <TestimonialMarqueeWall
      title="Trusted by 12,000 finance teams"
      description="From two-person startups to public companies, teams close their books faster with Tally."
      duration={45}
      testimonials={[
        { name: "Hannah Whitlock", role: "Controller, Arbor Health", avatar: "https://i.pravatar.cc/96?img=5", quote: "Month-end close went from nine days to three. My team actually takes lunch now.", rating: 5 },
        { name: "Kenji Watanabe", role: "CFO, Northbeam", avatar: "https://i.pravatar.cc/96?img=15", quote: "The reconciliation rules caught a $40k duplicate payment in the first week.", rating: 5 },
        { name: "Amara Nwosu", role: "Finance Ops, Loomly", avatar: "https://i.pravatar.cc/96?img=25", quote: "Our auditors asked what tool we use. That has never happened before.", rating: 5 },
        { name: "Lucas Ferreira", role: "VP Finance, Cartwheel", avatar: "https://i.pravatar.cc/96?img=53", quote: "Approvals live in Slack now, so nothing sits in an inbox for a week.", rating: 4 },
        { name: "Grace Liu", role: "Accountant, Pinecrest Labs", avatar: "https://i.pravatar.cc/96?img=9", quote: "Clean, fast, and the bank feeds just work. I stopped exporting CSVs.", rating: 5 },
        { name: "Owen Gallagher", role: "Founder, Driftwood Coffee", avatar: "https://i.pravatar.cc/96?img=60", quote: "I understand my own numbers for the first time in four years of business.", rating: 5 },
        { name: "Rania Haddad", role: "Head of FP&A, Solace", avatar: "https://i.pravatar.cc/96?img=41", quote: "Forecasts update the moment invoices land. Board prep is a one-hour job.", rating: 5 },
        { name: "Felix Brandt", role: "COO, Meadowlane", avatar: "https://i.pravatar.cc/96?img=11", quote: "Rolled it out across five entities without a consultant. Genuinely easy.", rating: 4 },
      ]}
    />
  );
}
