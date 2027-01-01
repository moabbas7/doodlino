"use client";

import MetroLineTimeline from "@/components/ui/metro-line-timeline";

const stops = [
  { date: "Spring 2019", title: "One oven", body: "Two friends rent a garage behind the station and bake forty loaves a night for three cafés.", major: true },
  { date: "Autumn 2019", title: "Saturday market", body: "The first stall. It sells out before ten, so a second table comes along the week after." },
  { date: "2020", title: "By bicycle", body: "With the cafés closed, bread goes out by cargo bike. Six hundred homes order in the first month." },
  { date: "2022", title: "The mill", body: "An old water mill gets a new stone. From now on the flour comes from fields within thirty kilometres.", major: true },
  { date: "2024", title: "Night school", body: "Bakers teach on Tuesdays. More than four hundred people have made their first sourdough here." },
  { date: "Today", title: "Five shops", body: "Eighty people, five shops, and still the same starter that lived in the garage fridge.", major: true },
];

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-8">
      <MetroLineTimeline stops={stops} line="M4" defaultStop={3} />
    </div>
  );
}
