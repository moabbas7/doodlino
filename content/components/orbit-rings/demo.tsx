"use client";

import { Calendar, Cloud, Code2, Database, FileText, Mail, MessageSquare, Sparkles, Video, Workflow } from "lucide-react";
import OrbitRings from "@/components/ui/orbit-rings";

const icon = (I: typeof Mail, color: string) => <I className="size-5" style={{ color }} aria-hidden="true" />;

export default function Demo() {
  return (
    <div className="grid w-full place-items-center gap-6 overflow-hidden px-4 py-10">
      <OrbitRings
        center={
          <span className="grid size-20 place-items-center rounded-3xl bg-foreground text-background shadow-xl">
            <Sparkles className="size-8" aria-hidden="true" />
          </span>
        }
        rings={[
          {
            radius: 90,
            duration: 18,
            items: [
              { node: icon(Mail, "#ea4335"), label: "Mail" },
              { node: icon(Calendar, "#2563eb"), label: "Calendar" },
              { node: icon(FileText, "#16a34a"), label: "Docs" },
            ],
          },
          {
            radius: 160,
            duration: 32,
            reverse: true,
            itemSize: 46,
            items: [
              { node: icon(Code2, "currentColor"), label: "Code" },
              { node: icon(MessageSquare, "#7c3aed"), label: "Chat" },
              { node: icon(Database, "#0891b2"), label: "Database" },
              { node: icon(Cloud, "#0ea5e9"), label: "Storage" },
              { node: icon(Video, "#db2777"), label: "Meetings" },
              { node: icon(Workflow, "#ea580c"), label: "Automations" },
            ],
          },
        ]}
      />
      <p className="max-w-sm text-center text-sm text-muted-foreground">Connect the tools your team already uses. Hover to pause.</p>
    </div>
  );
}
