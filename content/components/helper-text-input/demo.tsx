"use client";

import { AtSign, Search } from "lucide-react";
import { useState } from "react";
import HelperTextInput from "@/components/ui/helper-text-input";

export default function Demo() {
  const [handle, setHandle] = useState("maya.ortiz");
  const taken = handle.trim().toLowerCase() === "admin";

  return (
    <div className="mx-auto grid w-full max-w-md gap-5 rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
      <div>
        <h3 className="text-lg font-semibold tracking-tight">Create your workspace</h3>
        <p className="mt-1 text-sm text-muted-foreground">It takes less than a minute.</p>
      </div>
      <HelperTextInput
        label="Work email"
        type="email"
        placeholder="maya@northwind.studio"
        helperText="We'll send a 6-digit code to verify it."
        leading={<AtSign />}
        required
      />
      <HelperTextInput
        label="Username"
        value={handle}
        onChange={(e) => setHandle(e.target.value)}
        maxLength={20}
        showCount
        error={taken ? "That username is reserved. Try another." : undefined}
        success={!taken && handle.length >= 3}
        helperText="Letters, numbers and dots only."
      />
      <HelperTextInput label="Workspace URL" placeholder="northwind" trailing=".halcyon.app" />
      <HelperTextInput label="Password" type="password" defaultValue="hunter2-but-longer" helperText="At least 12 characters." />
      <HelperTextInput label="Search teammates" placeholder="Search by name" leading={<Search />} size="sm" disabled helperText="Available after setup." />
    </div>
  );
}
