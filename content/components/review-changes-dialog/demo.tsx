"use client";

import { useState } from "react";
import ReviewChangesDialog from "@/components/ui/review-changes-dialog";

const fields = [
  { id: "name", label: "Name of the café" },
  { id: "hours", label: "Open" },
  { id: "phone", label: "Phone" },
  { id: "note", label: "Note on the door" },
];
const first: Record<string, string> = { name: "Café Marlow", hours: "8 to 17, closed on Mondays", phone: "+44 1632 960 077", note: "Dogs are welcome" };

export default function Demo() {
  const [saved, setSaved] = useState(first);
  const [now, setNow] = useState({ ...first, name: "Marlow & Daughter", hours: "7 to 17, closed on Mondays", note: "Dogs are welcome, bicycles are not" });
  const [open, setOpen] = useState(false);
  const changes = fields.filter((f) => saved[f.id] !== now[f.id as keyof typeof now]).map((f) => ({ id: f.id, field: f.label, from: saved[f.id], to: now[f.id as keyof typeof now] }));
  return (
    <div className="grid min-h-[620px] w-full place-items-center px-5 py-12">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (changes.length) setOpen(true);
        }}
        className="w-full max-w-md"
      >
        <h2 className="text-3xl font-semibold tracking-tight">Your café on the map</h2>
        <div className="mt-6 space-y-4">
          {fields.map((f) => (
            <label key={f.id} className="block text-sm font-medium">
              {f.label}
              <input value={now[f.id as keyof typeof now]} onChange={(e) => setNow({ ...now, [f.id]: e.target.value })} className="mt-1.5 h-12 w-full rounded-xl border bg-background px-4 text-base font-normal outline-none focus-visible:border-foreground focus-visible:ring-4 focus-visible:ring-ring/25" />
            </label>
          ))}
        </div>
        <div className="mt-6 flex items-center gap-4">
          <button type="submit" disabled={!changes.length} className="h-12 rounded-full bg-foreground px-6 font-semibold text-background outline-none transition-opacity hover:opacity-85 focus-visible:ring-4 focus-visible:ring-ring/40 disabled:opacity-35">
            Save
          </button>
          <p role="status" className="text-sm text-muted-foreground">
            {changes.length ? (changes.length === 1 ? "1 unsaved change" : `${changes.length} unsaved changes`) : "Everything is saved"}
          </p>
        </div>
      </form>
      <ReviewChangesDialog
        open={open}
        onClose={() => setOpen(false)}
        changes={changes}
        onUndo={(id) => setNow({ ...now, [id]: saved[id] })}
        onSave={async () => {
          await new Promise((done) => setTimeout(done, 600));
          setSaved(now);
        }}
      />
    </div>
  );
}
