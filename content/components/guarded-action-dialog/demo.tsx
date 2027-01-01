"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import GuardedActionDialog from "@/components/ui/guarded-action-dialog";

const stats = [
  { label: "Projects", value: "14" },
  { label: "Deployments", value: "2,381" },
  { label: "Members", value: "9" },
];

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-4 p-6 text-center">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 text-left shadow-sm">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Danger zone</p>
        <h3 className="mt-1 font-semibold">Delete the Northwind Labs workspace</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {deleted ? "Workspace scheduled for deletion. You have 7 days to restore it." : "This removes every project, deploy and API key."}
        </p>
        <div className="mt-4">
          <GuardedActionDialog
            open={open}
            onOpenChange={setOpen}
            tone="destructive"
            trigger={
              <>
                <Trash2 className="size-4" aria-hidden /> Delete workspace
              </>
            }
            title="Delete Northwind Labs?"
            description="This permanently removes the workspace for all 9 members. Billing stops at the end of the current cycle."
            confirmLabel="Delete workspace"
            confirmPhrase="northwind-labs"
            onConfirm={() =>
              new Promise<void>((resolve) =>
                setTimeout(() => {
                  setDeleted(true);
                  resolve();
                }, 1200),
              )
            }
          >
            <dl className="grid grid-cols-3 gap-2">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl border border-border bg-muted/50 px-3 py-2.5">
                  <dt className="text-xs text-muted-foreground">{s.label}</dt>
                  <dd className="mt-0.5 text-lg font-semibold tabular-nums">{s.value}</dd>
                </div>
              ))}
            </dl>
          </GuardedActionDialog>
        </div>
      </div>
    </div>
  );
}
