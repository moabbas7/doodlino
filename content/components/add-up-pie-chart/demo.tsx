"use client";

import AddUpPieChart from "@/components/ui/add-up-pie-chart";

export default function Demo() {
  return (
    <div className="grid min-h-[600px] w-full place-items-center px-5 py-12 sm:px-10">
      <AddUpPieChart
        title="Where the wedding money went"
        whole="for 84 guests"
        format={(v) => `€${v.toLocaleString("en-US")}`}
        defaultPicked={["Food and drinks", "The band"]}
        slices={[
          { label: "Food and drinks", value: 6240, color: "#e5532d" },
          { label: "The barn", value: 3100, color: "#f2a51f" },
          { label: "The band", value: 1850, color: "#3b6cf6" },
          { label: "Photos", value: 1400, color: "#8a4fd3" },
          { label: "Flowers", value: 720, color: "#d9488b" },
          { label: "Clothes, rings", value: 1930, color: "#1f9d8a" },
        ]}
      />
    </div>
  );
}
