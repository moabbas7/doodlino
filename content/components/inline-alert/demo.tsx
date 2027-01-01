"use client";

import { useState } from "react";
import InlineAlert from "@/components/ui/inline-alert";

export default function Demo() {
  const [key, setKey] = useState(0);
  return (
    <div key={key} className="flex w-full flex-col items-center gap-3 px-4">
      <InlineAlert variant="info" title="New version available">
        Version 2.4 adds keyboard shortcuts and faster search.
      </InlineAlert>
      <InlineAlert variant="success" title="Payment received" action={{ label: "View receipt", onClick: () => {} }}>
        We charged $24.00 to the card ending 4242.
      </InlineAlert>
      <InlineAlert variant="warning" title="Storage almost full">
        You&rsquo;ve used 92% of your 10 GB.
      </InlineAlert>
      <InlineAlert variant="error" title="Couldn't save changes" action={{ label: "Try again", onClick: () => {} }}>
        Check your connection and retry.
      </InlineAlert>
      <button type="button" onClick={() => setKey((k) => k + 1)} className="mt-2 text-sm text-muted-foreground underline-offset-4 hover:underline">
        Reset alerts
      </button>
    </div>
  );
}
