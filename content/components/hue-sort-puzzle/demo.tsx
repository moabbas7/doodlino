"use client";

import HueSortPuzzle from "@/components/ui/hue-sort-puzzle";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-6 p-6 sm:p-10">
      <HueSortPuzzle />
      <p className="text-sm text-muted-foreground">Swap two tiles until every colour melts into the next.</p>
    </div>
  );
}
