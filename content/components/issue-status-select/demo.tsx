"use client";

import { useState } from "react";
import IssueStatusSelect from "@/components/ui/issue-status-select";

const issues = [
  { id: "WEB-214", title: "Search forgets the filter when you go back", status: "review", who: 32 },
  { id: "WEB-209", title: "Map pins overlap on small phones", status: "doing", who: 12 },
  { id: "WEB-201", title: "Write the empty state for saved places", status: "todo", who: 47 },
  { id: "WEB-187", title: "Receipts show the wrong time zone", status: "done", who: 5 },
  { id: "WEB-180", title: "Try a shorter sign-up", status: "backlog", who: 60 },
];

export default function Demo() {
  const [first, setFirst] = useState("doing");
  return (
    <div className="mx-auto min-h-[540px] w-full max-w-2xl p-4 sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">Release 4.2</h2>
        <IssueStatusSelect label="Release status" value={first} onValueChange={setFirst} />
      </div>
      <ul className="divide-y rounded-2xl border bg-background">
        {issues.map((it) => (
          <li key={it.id} className="flex items-center gap-2 py-2 pl-2 pr-4">
            <IssueStatusSelect compact label={`Status of ${it.id}`} defaultValue={it.status} />
            <span className="hidden w-[4.5rem] shrink-0 text-sm tabular-nums text-muted-foreground sm:block">{it.id}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{it.title}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.pravatar.cc/64?img=${it.who}`} alt="" className="size-6 rounded-full" />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground">Open a status and press a number from 1 to 6.</p>
    </div>
  );
}
