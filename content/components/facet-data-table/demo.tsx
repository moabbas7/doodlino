"use client";

import FacetDataTable from "@/components/ui/facet-data-table";

type Invoice = { id: string; customer: string; email: string; status: "Paid" | "Pending" | "Overdue"; plan: "Starter" | "Pro" | "Team"; amount: number; date: string };

const DATA: Invoice[] = [
  { id: "INV-1048", customer: "Harbor & Pine", email: "billing@harborpine.co", status: "Paid", plan: "Team", amount: 1240, date: "2026-11-02" },
  { id: "INV-1049", customer: "Lumen Labs", email: "ops@lumenlabs.io", status: "Pending", plan: "Pro", amount: 320, date: "2026-11-04" },
  { id: "INV-1050", customer: "Octave Studio", email: "hello@octave.studio", status: "Overdue", plan: "Starter", amount: 49, date: "2026-10-28" },
  { id: "INV-1051", customer: "Northwind Rail", email: "ap@northwindrail.com", status: "Paid", plan: "Team", amount: 2180, date: "2026-11-06" },
  { id: "INV-1052", customer: "Fernway", email: "finance@fernway.app", status: "Paid", plan: "Pro", amount: 320, date: "2026-11-07" },
  { id: "INV-1053", customer: "Casa Alba", email: "admin@casaalba.pt", status: "Pending", plan: "Starter", amount: 49, date: "2026-11-08" },
  { id: "INV-1054", customer: "Tidewater Supply", email: "pay@tidewater.co", status: "Paid", plan: "Team", amount: 1560, date: "2026-11-09" },
  { id: "INV-1055", customer: "Verdant Packaging", email: "ar@verdant.pk", status: "Overdue", plan: "Pro", amount: 640, date: "2026-10-19" },
  { id: "INV-1056", customer: "Halcyon Health", email: "billing@halcyon.health", status: "Paid", plan: "Pro", amount: 320, date: "2026-11-11" },
  { id: "INV-1057", customer: "Kestrel Air", email: "accounts@kestrel.aero", status: "Pending", plan: "Team", amount: 980, date: "2026-11-12" },
];

const TONE = { Paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400", Pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400", Overdue: "bg-destructive/10 text-destructive" } as const;
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function Demo() {
  return (
    <div className="w-full max-w-4xl p-4">
      <FacetDataTable<Invoice>
        caption="Invoices"
        data={DATA}
        pageSize={6}
        searchKeys={["id", "customer", "email"]}
        columns={[
          { key: "id", header: "Invoice", sortable: true, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
          { key: "customer", header: "Customer", sortable: true, cell: (r) => <div className="grid"><span className="font-medium">{r.customer}</span><span className="text-xs text-muted-foreground">{r.email}</span></div> },
          { key: "status", header: "Status", facet: true, cell: (r) => <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${TONE[r.status]}`}>{r.status}</span> },
          { key: "plan", header: "Plan", hideOnMobile: true },
          { key: "date", header: "Date", sortable: true, hideOnMobile: true },
          { key: "amount", header: "Amount", sortable: true, align: "right", cell: (r) => usd.format(r.amount) },
        ]}
      />
    </div>
  );
}
