"use client";

import { FileText, House, IdCard, Landmark } from "lucide-react";
import DocumentSlotUploader from "@/components/ui/document-slot-uploader";

/** Stands in for your own upload: a few steps, then done. */
async function pretend(_file: File, _slot: string, progress: (n: number) => void) {
  for (let i = 1; i <= 12; i++) {
    await new Promise((r) => setTimeout(r, 90 + ((i * 53) % 110)));
    progress(i / 12);
  }
}

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-4 sm:p-8">
      <DocumentSlotUploader
        title="Papers for your rental"
        description="Drop all of them here at once. We sort them by name."
        upload={pretend}
        initial={{ id: "passport-2024.pdf", income: "payslips-autumn.pdf" }}
        slots={[
          { id: "id", label: "Passport or ID card", hint: "Both sides, readable", icon: <IdCard />, match: ["passport", "id-card", "idcard"] },
          { id: "income", label: "Last three payslips", hint: "One file is easiest", icon: <Landmark />, match: ["payslip", "salary", "income"] },
          { id: "address", label: "Proof of address", hint: "A bill from the last 3 months", icon: <House />, match: ["bill", "address", "utility"] },
          { id: "letter", label: "Letter from your landlord", hint: "Says that the rent was paid", icon: <FileText />, match: ["landlord", "letter", "reference"] },
        ]}
      />
    </div>
  );
}
