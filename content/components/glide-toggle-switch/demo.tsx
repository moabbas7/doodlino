"use client";

import { useState } from "react";
import GlideToggleSwitch from "@/components/ui/glide-toggle-switch";

export default function Demo() {
  const [digest, setDigest] = useState(true);
  const [mentions, setMentions] = useState(true);
  const [marketing, setMarketing] = useState(false);

  return (
    <div className="w-full max-w-md p-4">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <header className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold tracking-tight">Notifications</h3>
            <p className="text-sm text-muted-foreground">Choose what lands in your inbox.</p>
          </div>
          <GlideToggleSwitch size="lg" showIcons defaultChecked aria-label="Enable all" />
        </header>
        <div className="mt-5 divide-y divide-border border-t border-border">
          <GlideToggleSwitch
            className="py-4"
            label="Weekly digest"
            description="A Monday summary of deploys, incidents and usage."
            checked={digest}
            onCheckedChange={setDigest}
          />
          <GlideToggleSwitch
            className="py-4"
            label="Mentions and replies"
            description="When someone tags you in a comment or review."
            checked={mentions}
            onCheckedChange={setMentions}
          />
          <GlideToggleSwitch
            className="py-4"
            label="Product announcements"
            description="Roughly two emails a month about new features."
            checked={marketing}
            onCheckedChange={setMarketing}
          />
          <GlideToggleSwitch
            className="pt-4"
            label="Security alerts"
            description="Required for workspace owners."
            defaultChecked
            disabled
          />
        </div>
        <div className="mt-5">
          <GlideToggleSwitch size="sm" defaultChecked labelPosition="right" label="Compact mode" />
        </div>
      </section>
    </div>
  );
}
