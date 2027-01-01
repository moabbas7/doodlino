"use client";

import SortableDataTable from "@/components/ui/sortable-data-table";

type Invoice = { id: string; customer: string; email: string; status: "Paid" | "Pending" | "Overdue"; amount: number };

const ROWS: Invoice[] = [
  { id: "INV-1042", customer: "Amara Okafor", email: "amara@northwind.io", status: "Paid", amount: 1240 },
  { id: "INV-1043", customer: "Leo Brandt", email: "leo@peakline.co", status: "Pending", amount: 380 },
  { id: "INV-1044", customer: "Sana Mirza", email: "sana@lumen.app", status: "Paid", amount: 2150 },
  { id: "INV-1045", customer: "Diego Alvarez", email: "diego@orbitly.dev", status: "Overdue", amount: 990 },
  { id: "INV-1046", customer: "Hana Sato", email: "hana@quanta.jp", status: "Paid", amount: 640 },
  { id: "INV-1047", customer: "Noah Fischer", email: "noah@fischer.de", status: "Pending", amount: 120 },
  { id: "INV-1048", customer: "Ines Costa", email: "ines@cobalt.pt", status: "Paid", amount: 1780 },
  { id: "INV-1049", customer: "Omar Haddad", email: "omar@hexa.ae", status: "Overdue", amount: 455 },
];

const TONE = { Paid: "text-emerald-600 dark:text-emerald-400", Pending: "text-amber-600 dark:text-amber-400", Overdue: "text-red-600 dark:text-red-400" };

export default function Demo() {
  return (
    <div className="w-full px-4">
      <SortableDataTable
        className="mx-auto"
        rows={ROWS}
        searchKeys={["customer", "email", "id"]}
        columns={[
          { key: "id", header: "Invoice" },
          {
            key: "customer",
            header: "Customer",
            render: (r) => (
              <div>
                <div className="font-medium">{r.customer}</div>
                <div className="text-xs text-muted-foreground">{r.email}</div>
              </div>
            ),
          },
          { key: "status", header: "Status", render: (r) => <span className={`font-medium ${TONE[r.status]}`}>{r.status}</span> },
          { key: "amount", header: "Amount", align: "right", render: (r) => `$${r.amount.toLocaleString()}` },
        ]}
      />
    </div>
  );
}
