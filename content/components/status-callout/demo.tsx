"use client";

import { useState } from "react";
import StatusCallout from "@/components/ui/status-callout";

export default function Demo() {
  const [round, setRound] = useState(0);
  return (
    <div key={round} className="mx-auto grid w-full max-w-md gap-3 p-6">
      <StatusCallout tone="success" title="Payment received" description="Invoice #1042 was paid in full. A receipt is on its way." autoClose={6} />
      <StatusCallout
        tone="warning"
        title="Storage almost full"
        description="You have used 92% of your 10 GB."
        details="Large files in Shared Drive take up most of the space. Old versions are kept for 30 days."
        action={{ label: "Upgrade plan", onClick: () => {} }}
      />
      <StatusCallout tone="error" title="Couldn't publish" description="Two pages have broken links." details="/pricing links to /plans/old, and /blog/launch links to a deleted image." />
      <StatusCallout tone="info" title="New version available" description="Reload to get the latest features." action={{ label: "Reload", onClick: () => setRound((r) => r + 1) }} />
      <button type="button" onClick={() => setRound((r) => r + 1)} className="justify-self-center text-sm text-muted-foreground underline-offset-4 hover:underline">Show all again</button>
    </div>
  );
}
