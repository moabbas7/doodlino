"use client";

import { useState } from "react";
import { FolderCog, Trash2, TriangleAlert } from "lucide-react";
import StackedLayerDialog from "@/components/ui/stacked-layer-dialog";

const PROJECT = "orbit-checkout";

const field =
  "mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";
const ghost =
  "inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring";
const solid =
  "inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  return (
    <div className="flex min-h-64 w-full flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-sm text-muted-foreground">Settings open in a dialog. Deleting opens a second one on top.</p>
      <StackedLayerDialog
        open={open}
        onOpenChange={setOpen}
        trigger={
          <>
            <FolderCog className="size-4" aria-hidden /> Project settings
          </>
        }
        icon={<FolderCog className="size-5" aria-hidden />}
        title="Project settings"
        description="Changes apply to every environment of orbit-checkout."
        footer={({ close }) => (
          <>
            <button type="button" onClick={close} className={ghost}>
              Cancel
            </button>
            <button type="button" onClick={close} className={solid}>
              Save changes
            </button>
          </>
        )}
      >
        <div className="space-y-4 text-left">
          <div>
            <label htmlFor="sld-name" className="text-sm font-medium">
              Project name
            </label>
            <input id="sld-name" defaultValue={PROJECT} className={field} data-autofocus />
          </div>
          <div>
            <label htmlFor="sld-domain" className="text-sm font-medium">
              Production domain
            </label>
            <input id="sld-domain" defaultValue="checkout.example.com" className={field} />
          </div>
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
            <p className="text-sm font-semibold">Danger zone</p>
            <p className="mt-1 text-sm text-muted-foreground">Deleting removes 14 deployments, 3 domains and all build logs.</p>
            <div className="mt-3">
              <StackedLayerDialog
                size="sm"
                tone="destructive"
                trigger={
                  <>
                    <Trash2 className="size-4" aria-hidden /> Delete project
                  </>
                }
                triggerClassName="h-9 bg-destructive px-4 text-destructive-foreground"
                icon={<TriangleAlert className="size-5" aria-hidden />}
                title="Delete orbit-checkout?"
                description="This can't be undone. Type the project name to confirm."
                onOpenChange={(o) => !o && setConfirmText("")}
                footer={({ close }) => (
                  <>
                    <button type="button" onClick={close} className={ghost}>
                      Keep project
                    </button>
                    <button
                      type="button"
                      disabled={confirmText !== PROJECT}
                      onClick={() => {
                        close();
                        setOpen(false);
                      }}
                      className="inline-flex h-10 items-center justify-center rounded-full bg-destructive px-5 text-sm font-medium text-destructive-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
                    >
                      Delete forever
                    </button>
                  </>
                )}
              >
                <label htmlFor="sld-confirm" className="text-sm text-muted-foreground">
                  Type <span className="font-mono font-medium text-foreground">{PROJECT}</span>
                </label>
                <input
                  id="sld-confirm"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  className={field}
                  data-autofocus
                />
              </StackedLayerDialog>
            </div>
          </div>
        </div>
      </StackedLayerDialog>
    </div>
  );
}
