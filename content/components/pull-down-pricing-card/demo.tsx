"use client";

import PullDownPricingCard from "@/components/ui/pull-down-pricing-card";

export default function Demo() {
  return (
    <div className="flex min-h-[800px] w-full items-start justify-center px-6 py-12">
      <PullDownPricingCard
        defaultStep={1}
        currency="€"
        steps={[
          { name: "One window", price: 9, adds: ["Bookings for one room", "Reminders by email"] },
          { name: "Whole house", price: 24, adds: ["Up to twelve rooms", "Cleaning list for every morning", "Guests pay online"] },
          { name: "Whole street", price: 59, adds: ["As many houses as you like", "Your own web address", "A person on the phone, also on Sundays"] },
        ]}
        action={(step) => (
          <a href={`#${step.price}`} className="grid h-12 place-items-center rounded-full bg-white font-semibold text-[#17322b] outline-none transition-opacity hover:opacity-90 focus-visible:ring-4 focus-visible:ring-white/50">
            Start with {step.name.toLowerCase()}
          </a>
        )}
      />
    </div>
  );
}
