"use client";

import { useState } from "react";
import SpringDialog from "@/components/ui/spring-dialog";

export default function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-10 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-transform active:scale-95"
      >
        Invite teammate
      </button>
      <SpringDialog
        open={open}
        onOpenChange={setOpen}
        title="Invite a teammate"
        description="They'll get an email with a link to join this workspace."
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-full border px-5 text-sm font-medium hover:bg-muted">
              Cancel
            </button>
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-full bg-foreground px-5 text-sm font-medium text-background">
              Send invite
            </button>
          </>
        }
      >
        <label className="text-sm font-medium" htmlFor="invite-email">
          Email
        </label>
        <input
          id="invite-email"
          type="email"
          placeholder="name@company.com"
          className="mt-1.5 h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </SpringDialog>
    </>
  );
}
