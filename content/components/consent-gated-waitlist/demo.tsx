"use client";

import ConsentGatedWaitlist from "@/components/ui/consent-gated-waitlist";

export default function Demo() {
  return (
    <div className="flex min-h-[560px] w-full items-center justify-center p-4">
      <ConsentGatedWaitlist
        onSubmit={async () => {
          await new Promise((r) => setTimeout(r, 1400));
        }}
      />
    </div>
  );
}
