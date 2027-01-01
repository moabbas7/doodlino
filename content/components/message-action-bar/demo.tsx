"use client";

import MessageActionBar from "@/components/ui/message-action-bar";

export default function Demo() {
  return (
    <div className="w-full max-w-xl p-6">
      <div className="flex gap-3">
        <span className="grid size-8 flex-none place-items-center rounded-full bg-foreground text-xs font-semibold text-background">AI</span>
        <div className="min-w-0">
          <div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed">
            Your trip fits in four days: two in Lisbon for the old town and food markets, one day trip to Sintra, and a final day on the coast at Cascais. Book the Sintra train before 9am to beat the queues.
          </div>
          <MessageActionBar className="mt-1.5" />
        </div>
      </div>
    </div>
  );
}
