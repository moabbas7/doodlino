"use client";

import { FolderPlus } from "lucide-react";
import EmptyState from "@/components/ui/empty-state";

export default function Demo() {
  return (
    <div className="w-full px-4">
      <EmptyState
        className="mx-auto"
        icon={FolderPlus}
        title="No projects yet"
        description="Projects keep your pages, assets and teammates in one place. Create your first one to get going."
        actionLabel="New project"
        onAction={() => alert("Create project")}
        secondary={<button type="button" className="text-sm font-medium text-muted-foreground hover:text-foreground">Import from GitHub</button>}
      />
    </div>
  );
}
