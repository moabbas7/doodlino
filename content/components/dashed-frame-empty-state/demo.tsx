"use client";

import { FileText, Plus, Search, Upload, Users } from "lucide-react";
import DashedFrameEmptyState from "@/components/ui/dashed-frame-empty-state";

export default function Demo() {
  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-4 sm:p-8">
      <DashedFrameEmptyState
        icon={FileText}
        sideIcons={[Search, Users]}
        title="No invoices in this workspace"
        description="Invoices you send from Ledgerline show up here with their status, due date and payment history. Create one or import from a CSV."
        secondaryAction={{ label: "Import CSV", icon: Upload }}
        primaryAction={{ label: "New invoice", icon: Plus }}
        footnote={
          <>
            Need help?{" "}
            <a
              href="#guide"
              className="font-medium text-foreground underline underline-offset-4 hover:no-underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Read the invoicing guide
            </a>
          </>
        }
      />
    </div>
  );
}
