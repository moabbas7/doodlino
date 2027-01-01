import GradientGlowFaq from "@/components/ui/gradient-glow-faq";

export default function Demo() {
  return (
    <GradientGlowFaq
      eyebrow="Billing & plans"
      title="Questions, answered"
      description="What finance and ops teams ask before moving their spend management to Ledgerly. Can't find yours? We reply within two hours."
      items={[
        {
          question: "How long does it take to get our corporate cards?",
          answer:
            "Virtual cards are ready the minute your account is approved, usually the same day. Physical cards ship in 3 to 5 business days to any address in the US, UK or EU.",
        },
        {
          question: "Can we sync expenses with our accounting software?",
          answer:
            "Yes. Two-way sync keeps vendors, categories and receipts matched with your ledger every 15 minutes, and month-end close exports are one click.",
        },
        {
          question: "Are there fees for international transactions?",
          answer:
            "No foreign transaction fees on the Scale plan. On Starter we charge a flat 1% with the live mid-market rate, shown before every payment.",
        },
        {
          question: "How do spending limits and approvals work?",
          answer:
            "Set limits per card, team or vendor, and route anything above a threshold to a manager. Approvers get a push notification and can approve from their phone in one tap.",
        },
        {
          question: "What happens to our data if we cancel?",
          answer:
            "You keep read access for 90 days and can export every transaction, receipt and audit log as CSV or PDF. After that, data is permanently deleted from our servers.",
        },
      ]}
      contact={{
        title: "Talk to a finance specialist",
        text: "Get a 20-minute walkthrough tailored to your team's approval flow.",
        label: "Book a call",
        href: "#book",
      }}
    />
  );
}
