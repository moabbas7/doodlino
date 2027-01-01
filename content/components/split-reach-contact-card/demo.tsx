"use client";

import SplitReachContactCard from "@/components/ui/split-reach-contact-card";

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-4">
      <SplitReachContactCard
        title="Let's build something calm and fast"
        subtitle="Tell Lumen Works about your product and we will reply within one business day."
        onSubmit={async (values) => {
          await new Promise((r) => setTimeout(r, 1200));
          if (values.message.toLowerCase().includes("fail")) throw new Error("Demo failure");
        }}
      />
    </div>
  );
}
