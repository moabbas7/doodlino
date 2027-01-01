"use client";

import { useState } from "react";
import InkStrokeCheckbox from "@/components/ui/ink-stroke-checkbox";

const TOPICS = [
  { id: "mentions", label: "Mentions and replies", description: "When someone @mentions you or answers your comment." },
  { id: "deploys", label: "Deploy results", description: "A short summary each time a production deploy finishes." },
  { id: "billing", label: "Billing receipts", description: "Invoices and payment confirmations for this workspace." },
  { id: "digest", label: "Weekly digest", description: "Top activity across your projects, every Monday at 9:00." },
];

export default function Demo() {
  const [on, setOn] = useState<Record<string, boolean>>({ mentions: true, deploys: true, billing: false, digest: false });
  const [terms, setTerms] = useState(false);
  const count = Object.values(on).filter(Boolean).length;
  const all = count === TOPICS.length ? true : count === 0 ? false : "indeterminate";

  return (
    <div className="flex w-full justify-center p-4">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="w-full max-w-md rounded-3xl border border-border bg-card p-5 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.35)] sm:p-6"
      >
        <h2 className="text-lg font-semibold tracking-tight">Email notifications</h2>
        <p className="mt-1 text-sm text-muted-foreground">Choose what lands in maya@northwind.studio.</p>

        <div className="mt-5 rounded-2xl border border-border bg-background">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <InkStrokeCheckbox
              label="All notifications"
              checked={all}
              onCheckedChange={(v) => setOn(Object.fromEntries(TOPICS.map((t) => [t.id, v])))}
            />
            <span className="text-xs text-muted-foreground tabular-nums">
              {count} of {TOPICS.length}
            </span>
          </div>
          <div className="space-y-4 px-4 py-4">
            {TOPICS.map((t) => (
              <InkStrokeCheckbox
                key={t.id}
                name={`notify-${t.id}`}
                label={t.label}
                description={t.description}
                checked={on[t.id]}
                onCheckedChange={(v) => setOn((cur) => ({ ...cur, [t.id]: v }))}
              />
            ))}
            <InkStrokeCheckbox
              label="Security alerts"
              description="Always on for workspace owners."
              checked
              disabled
            />
          </div>
        </div>

        <InkStrokeCheckbox
          className="mt-4"
          variant="card"
          size="sm"
          required
          checked={terms}
          onCheckedChange={setTerms}
          label="I agree to receive product emails"
          description="You can unsubscribe from any email with one click."
        />

        <button
          type="submit"
          disabled={!terms}
          className="mt-5 h-11 w-full rounded-full bg-primary text-sm font-medium text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-40"
        >
          Save preferences
        </button>
      </form>
    </div>
  );
}
