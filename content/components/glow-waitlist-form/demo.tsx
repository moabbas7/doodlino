"use client";

import GlowWaitlistForm from "@/components/ui/glow-waitlist-form";

export default function Demo() {
  return (
    <div className="w-full px-4 py-16">
      <GlowWaitlistForm subtitle="Be first to try the new editor. We let people in every Friday." count={4219} onSubmit={() => new Promise((r) => setTimeout(r, 1000))} />
    </div>
  );
}
