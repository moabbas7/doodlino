"use client";

import { useState } from "react";
import CountedFieldTextarea from "@/components/ui/counted-field-textarea";

export default function Demo() {
  const [summary, setSummary] = useState("Checkout fails on Safari 17 when the saved address has an apartment number. ");
  const tooShort = summary.trim().length > 0 && summary.trim().length < 20;

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center px-4 py-10">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="w-full max-w-lg space-y-6 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm"
      >
        <div>
          <h3 className="text-base font-semibold">Report a bug</h3>
          <p className="mt-1 text-sm text-muted-foreground">Our on-call engineer reads every report within the hour.</p>
        </div>
        <CountedFieldTextarea
          label="What happened?"
          required
          maxLength={280}
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Describe what you expected and what you saw instead"
          error={tooShort ? "Please add a little more detail (at least 20 characters)." : undefined}
          helperText="Include the browser, page and the steps that led to it."
        />
        <CountedFieldTextarea
          label="Internal notes"
          rows={2}
          placeholder="Only visible to the support team"
          helperText="Markdown is supported."
          showCount={false}
        />
        <CountedFieldTextarea label="Customer reply" disabled rows={2} defaultValue="Locked while the ticket is escalated." />
        <div className="flex justify-end">
          <button
            type="submit"
            className="h-10 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Send report
          </button>
        </div>
      </form>
    </div>
  );
}
