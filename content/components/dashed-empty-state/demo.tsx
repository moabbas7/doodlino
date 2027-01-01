"use client";

import { FolderPlus, SearchX } from "lucide-react";
import DashedEmptyState from "@/components/ui/dashed-empty-state";

export default function Demo() {
  return (
    <div className="grid w-full max-w-4xl gap-6 p-6 md:grid-cols-2">
      <DashedEmptyState icon={FolderPlus} title="No projects yet" description="Projects keep your pages, assets and team in one place. Create one to get started." action={{ label: "New project", href: "#new" }} secondary={{ label: "Import", href: "#import" }} />
      <DashedEmptyState icon={SearchX} title="No results for “invoice 2025”" description="Check the spelling or try fewer words." action={{ label: "Clear search", href: "#clear" }} />
    </div>
  );
}
