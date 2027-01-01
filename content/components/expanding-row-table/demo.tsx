"use client";

import ExpandingRowTable, { type ProjectRow } from "@/components/ui/expanding-row-table";

const face = (n: number) => `https://i.pravatar.cc/64?img=${n}`;
const rows: ProjectRow[] = [
  { id: "ferry", name: "Ferry ticket app", client: "Northline Ferries", owner: { name: "Ines Carvalho", photo: face(44) }, due: "2027-02-12", budget: 64000, spent: 41200, note: "The harbour wants the signs in three languages.", steps: [{ title: "Interviews", date: "2026-11-09", done: true }, { title: "Prototype", date: "2026-12-14", done: true }, { title: "Pilot route", date: "2027-01-18" }, { title: "All routes", date: "2027-02-12" }] },
  { id: "museum", name: "Audio guide", client: "Museum of Glass", owner: { name: "Tom Okafor", photo: face(53) }, due: "2027-01-22", budget: 28000, spent: 26300, note: "Two rooms still need a second take.", steps: [{ title: "Script", date: "2026-10-05", done: true }, { title: "Recording", date: "2026-11-23", done: true }, { title: "Mixing", date: "2026-12-18", done: true }, { title: "Opening", date: "2027-01-22" }] },
  { id: "bakery", name: "Wholesale orders", client: "Fennel Bakery", owner: { name: "Mara Lind", photo: face(47) }, due: "2027-03-30", budget: 36000, spent: 9800, note: "Waiting for the price list of the mill.", steps: [{ title: "Kick-off", date: "2026-12-02", done: true }, { title: "Order form", date: "2027-01-29" }, { title: "Test week", date: "2027-03-01" }, { title: "Launch", date: "2027-03-30" }] },
  { id: "clinic", name: "Waiting room screens", client: "Alder Clinic", owner: { name: "Yusuf Demir", photo: face(12) }, due: "2027-02-26", budget: 19500, spent: 11700, note: "The first screen is up on the second floor.", steps: [{ title: "Layout", date: "2026-11-30", done: true }, { title: "First screen", date: "2026-12-21", done: true }, { title: "Four floors", date: "2027-02-26" }] },
];

export default function Demo() {
  return (
    <div className="mx-auto min-h-[520px] w-full max-w-4xl p-4 sm:p-8">
      <ExpandingRowTable rows={rows} caption="Projects in progress" defaultOpen="ferry" />
    </div>
  );
}
