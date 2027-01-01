"use client";

import SlidingTabs from "@/components/ui/sliding-tabs";

const Panel = ({ title, text }: { title: string; text: string }) => (
  <div className="rounded-2xl border bg-card p-5">
    <h3 className="font-semibold">{title}</h3>
    <p className="mt-1 text-sm text-muted-foreground">{text}</p>
  </div>
);

export default function Demo() {
  return (
    <SlidingTabs
      tabs={[
        { id: "overview", label: "Overview", content: <Panel title="Overview" text="A quick summary of this week: 12 deploys, 0 incidents." /> },
        { id: "activity", label: "Activity", content: <Panel title="Activity" text="Sana merged 3 pull requests and opened a new issue." /> },
        { id: "settings", label: "Settings", content: <Panel title="Settings" text="Notifications, members and billing live here." /> },
        { id: "billing", label: "Billing", content: <Panel title="Billing" text="Pro plan, renews on the 1st of every month." /> },
      ]}
    />
  );
}
