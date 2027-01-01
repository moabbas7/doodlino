"use client";

import SlidingTabTable from "@/components/ui/sliding-tab-table";

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-4xl p-4 sm:p-8">
      <SlidingTabTable
        title="Recent invoices"
        description="Billing activity for Harbor Analytics, August 2026."
        tabs={[
          { value: "all", label: "All" },
          { value: "paid", label: "Paid" },
          { value: "pending", label: "Pending" },
          { value: "overdue", label: "Overdue" },
          { value: "refunded", label: "Refunded" },
        ]}
        rows={[
          { id: "INV-3187", customer: "Amara Chen", email: "amara@fieldnote.app", avatar: "https://i.pravatar.cc/64?img=44", plan: "Business, annual", amount: 5880, date: "Aug 18", status: "paid" },
          { id: "INV-3186", customer: "Tomás Herrera", email: "tomas@rutaverde.mx", avatar: "https://i.pravatar.cc/64?img=60", plan: "Growth", amount: 349, date: "Aug 17", status: "pending" },
          { id: "INV-3185", customer: "Ingrid Solberg", email: "ingrid@fjordworks.no", avatar: "https://i.pravatar.cc/64?img=24", plan: "Growth", amount: 349, date: "Aug 15", status: "paid" },
          { id: "INV-3184", customer: "Kwame Mensah", email: "kwame@tallyhq.com", avatar: "https://i.pravatar.cc/64?img=67", plan: "Starter", amount: 59, date: "Aug 12", status: "overdue" },
          { id: "INV-3183", customer: "Priya Natarajan", email: "priya@orbitly.in", avatar: "https://i.pravatar.cc/64?img=29", plan: "Business", amount: 490, date: "Aug 10", status: "paid" },
          { id: "INV-3182", customer: "Elias Weber", email: "elias@kontor.de", avatar: "https://i.pravatar.cc/64?img=51", plan: "Growth", amount: 349, date: "Aug 07", status: "refunded" },
          { id: "INV-3181", customer: "Chloé Martin", email: "chloe@papeterie.fr", avatar: "https://i.pravatar.cc/64?img=20", plan: "Starter", amount: 59, date: "Aug 03", status: "pending" },
        ]}
      />
    </div>
  );
}
