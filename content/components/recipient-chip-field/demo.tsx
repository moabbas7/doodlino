"use client";

import RecipientChipField from "@/components/ui/recipient-chip-field";

const contacts = [
  { name: "Amina Yusuf", email: "amina@fieldwork.studio", avatar: "https://i.pravatar.cc/80?img=47" },
  { name: "Jonas Lindqvist", email: "jonas@fieldwork.studio", avatar: "https://i.pravatar.cc/80?img=12" },
  { name: "Priya Raman", email: "priya@fieldwork.studio", avatar: "https://i.pravatar.cc/80?img=32" },
  { name: "Mateo Alvarez", email: "mateo@northpier.co" },
  { name: "Sofia Marin", email: "sofia@northpier.co", avatar: "https://i.pravatar.cc/80?img=5" },
  { name: "Aiko Tanaka", email: "aiko@northpier.co" },
];

export default function Demo() {
  return (
    <div className="mx-auto min-h-[420px] w-full max-w-xl p-4 sm:p-8">
      <h2 className="mb-1 text-xl font-semibold tracking-tight">Share the prototype</h2>
      <p className="mb-5 text-sm text-muted-foreground">Everyone gets a link that works for seven days.</p>
      <RecipientChipField label="To" contacts={contacts} defaultValue={["amina@fieldwork.studio", "mateo@northpier.co", "lena@studio"]} />
    </div>
  );
}
