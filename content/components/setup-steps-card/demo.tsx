"use client";

import { useState } from "react";
import SetupStepsCard from "@/components/ui/setup-steps-card";

const STEPS = [
  { id: "account", title: "Create your account", working: "Securing your login…", done: "Signed in as maya@northwind.co" },
  { id: "import", title: "Import your projects", working: "Copying 12 projects from Trello…", done: "12 projects and 184 tasks imported" },
  { id: "team", title: "Invite your team", working: "Sending invites…", done: "4 teammates invited" },
];

export default function Demo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-4 p-6">
      <SetupStepsCard key={run} steps={STEPS} />
      <button type="button" onClick={() => setRun((r) => r + 1)} className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        Replay
      </button>
    </div>
  );
}
