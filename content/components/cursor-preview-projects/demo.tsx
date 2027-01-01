"use client";

import CursorPreviewProjects from "@/components/ui/cursor-preview-projects";

const P = (title: string, client: string, year: string, seed: string) => ({ title, client, year, href: `#${seed}`, image: `https://picsum.photos/seed/dd-work-${seed}/640/480`, imageAlt: `${title} for ${client}` });

export default function Demo() {
  return (
    <div className="w-full">
      <CursorPreviewProjects
        projects={[
          P("Harbor rebrand", "Harbor & Pine", "2026", "harbor"),
          P("Lumen mobile app", "Lumen Labs", "2026", "lumen"),
          P("Octave identity", "Octave Studio", "2025", "octave"),
          P("Northwind booking", "Northwind Rail", "2025", "northwind"),
          P("Fernway website", "Fernway", "2024", "fernway"),
        ]}
      />
    </div>
  );
}
