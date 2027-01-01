"use client";

import LivingCellsBackground from "@/components/ui/living-cells-background";

export default function Demo() {
  return (
    <LivingCellsBackground className="grid min-h-screen w-full place-items-center bg-background px-6">
      <div className="max-w-xl rounded-[32px] bg-background p-8 shadow-2xl shadow-black/10 dark:bg-card text-center sm:p-12">
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">Three simple rules, no two evenings alike</h1>
        <p className="mt-5 text-pretty text-lg text-muted-foreground">An open night about growing things: crystals, cities, bread. Bring a question.</p>
        <a href="#seat" className="mt-8 inline-grid h-12 place-items-center rounded-full bg-foreground px-6 font-semibold text-background outline-none transition-opacity hover:opacity-85 focus-visible:ring-4 focus-visible:ring-ring/40">
          Keep a chair for me
        </a>
      </div>
    </LivingCellsBackground>
  );
}
