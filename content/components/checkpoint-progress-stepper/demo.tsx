"use client";

import { useState } from "react";
import CheckpointProgressStepper from "@/components/ui/checkpoint-progress-stepper";

const STEPS = [
  {
    title: "Your details",
    description: "Name and work email",
    content: (
      <div>
        <h3 className="text-base font-semibold">Tell us who you are</h3>
        <p className="mt-1 text-sm text-muted-foreground">Signed in as maya.okafor@northwind.io. We use this for receipts and security alerts.</p>
      </div>
    ),
  },
  {
    title: "Workspace",
    description: "Team name and URL",
    content: (
      <div>
        <h3 className="text-base font-semibold">Name your workspace</h3>
        <p className="mt-1 text-sm text-muted-foreground">Northwind Design will live at northwind.atlasboard.app. You can change it later.</p>
      </div>
    ),
  },
  {
    title: "Invite team",
    description: "4 seats included",
    content: (
      <div>
        <h3 className="text-base font-semibold">Bring your people</h3>
        <p className="mt-1 text-sm text-muted-foreground">3 invites ready: Jonas, Priya and Leo. Each gets an email with a one-click join link.</p>
      </div>
    ),
  },
  {
    title: "Plan",
    description: "Team, $24 per seat",
    content: (
      <div>
        <h3 className="text-base font-semibold">Team plan, billed yearly</h3>
        <p className="mt-1 text-sm text-muted-foreground">4 seats at $24 each = $96 a month. Your 14-day trial starts today.</p>
      </div>
    ),
  },
  {
    title: "Launch",
    description: "Review and go live",
    content: (
      <div>
        <h3 className="text-base font-semibold">Everything looks good</h3>
        <p className="mt-1 text-sm text-muted-foreground">Press Finish to open your new workspace and import your first board.</p>
      </div>
    ),
  },
];

export default function Demo() {
  const [step, setStep] = useState(1);
  return (
    <div className="flex w-full justify-center p-4">
      <CheckpointProgressStepper steps={STEPS} current={step} onChange={setStep} defaultCurrent={1} label="Workspace setup" />
    </div>
  );
}
