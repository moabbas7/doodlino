"use client";

import ThinkingModePromptBox from "@/components/ui/thinking-mode-prompt-box";

export default function Demo() {
  return (
    <div className="w-full px-4 py-10">
      <ThinkingModePromptBox
        initialMessages={[
          { id: "d1", role: "user", text: "Plan a 3-day launch checklist for our new invoicing feature." },
          {
            id: "d2",
            role: "assistant",
            text: "Day 1: freeze scope, write release notes and brief support. Day 2: ship to 10% of workspaces and watch failed-payment alerts. Day 3: roll out to everyone, send the announcement email at 9:00 and post the changelog.",
          },
          { id: "d3", role: "user", text: "Turn day 3 into a short email for customers.", mode: "canvas" },
          {
            id: "d4",
            role: "assistant",
            text: "Drafted on the canvas: \"Invoices now send themselves. Set a schedule once and Ledgerly follows up on late payments for you.\" Want a shorter subject line too?",
          },
        ]}
      />
    </div>
  );
}
