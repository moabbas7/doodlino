"use client";

import PaperFolderTabs from "@/components/ui/paper-folder-tabs";

const Rows = ({ rows }: { rows: [string, string][] }) => (
  <dl className="mt-5 grid gap-3 text-sm">
    {rows.map(([a, b]) => (
      <div key={a} className="flex justify-between gap-6 border-b border-black/10 pb-3 last:border-0 last:pb-0">
        <dt>{a}</dt>
        <dd className="shrink-0 font-semibold tabular-nums">{b}</dd>
      </div>
    ))}
  </dl>
);

const folders = [
  {
    id: "house",
    label: "House",
    color: "#f3cf7a",
    count: 4,
    content: (
      <>
        <h3 className="text-xl font-semibold tracking-tight">Lindenstrasse 14</h3>
        <p className="mt-1 text-sm opacity-70">Lease, meters and who to call when the heating stops.</p>
        <Rows rows={[["Lease runs until", "31 March 2028"], ["Rent, warm", "€1,240"], ["Deposit paid", "€2,900"], ["Heating service", "Every September"]]} />
      </>
    ),
  },
  {
    id: "car",
    label: "Car",
    color: "#f0a58f",
    count: 3,
    content: (
      <>
        <h3 className="text-xl font-semibold tracking-tight">Blue estate, 2019</h3>
        <p className="mt-1 text-sm opacity-70">Winter tyres are in the cellar, second shelf.</p>
        <Rows rows={[["Next inspection", "June 2027"], ["Insurance", "€412 a year"], ["Last oil change", "48,200 km"]]} />
      </>
    ),
  },
  {
    id: "health",
    label: "Health",
    color: "#a9c5ea",
    count: 3,
    content: (
      <>
        <h3 className="text-xl font-semibold tracking-tight">Appointments</h3>
        <p className="mt-1 text-sm opacity-70">Bring the yellow booklet to the first one.</p>
        <Rows rows={[["Dentist", "12 February, 9:30"], ["Eye test", "3 March, 14:00"], ["Tetanus booster due", "2031"]]} />
      </>
    ),
  },
  {
    id: "taxes",
    label: "Taxes",
    color: "#cdb6e6",
    count: 2,
    content: (
      <>
        <h3 className="text-xl font-semibold tracking-tight">Tax year 2026</h3>
        <p className="mt-1 text-sm opacity-70">Two receipts are still missing.</p>
        <Rows rows={[["Due", "31 July 2027"], ["Expected refund", "€638"]]} />
      </>
    ),
  },
];

export default function Demo() {
  return (
    <div className="mx-auto min-h-[460px] w-full max-w-2xl p-3 pt-8 sm:p-8">
      <PaperFolderTabs label="Household papers" folders={folders} />
    </div>
  );
}
