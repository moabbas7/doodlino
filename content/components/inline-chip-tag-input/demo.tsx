"use client";

import { useState } from "react";
import InlineChipTagInput from "@/components/ui/inline-chip-tag-input";

export default function Demo() {
  const [skills, setSkills] = useState(["Figma", "Next.js", "Motion design"]);
  return (
    <div className="flex w-full justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-sm">
        <h3 className="text-base font-semibold">Edit your profile</h3>
        <p className="mt-1 mb-5 text-sm text-muted-foreground">Skills help recruiters find you on Northwind Talent.</p>
        <InlineChipTagInput
          label="Skills"
          placeholder="Add a skill…"
          value={skills}
          onChange={setSkills}
          max={8}
          suggestions={["Tailwind CSS", "Prototyping", "User research", "TypeScript"]}
        />
      </div>
    </div>
  );
}
