"use client";

import { useState } from "react";
import RecursiveFileTree from "@/components/ui/recursive-file-tree";

const TREE = [
  { name: "src", children: [
    { name: "app", children: [{ name: "layout.tsx" }, { name: "page.tsx" }, { name: "globals.css" }, { name: "dashboard", children: [{ name: "page.tsx" }, { name: "loading.tsx" }] }] },
    { name: "components", children: [{ name: "button.tsx" }, { name: "card.tsx" }, { name: "ui", children: [{ name: "dialog.tsx" }, { name: "tooltip.tsx" }] }] },
    { name: "lib", children: [{ name: "utils.ts" }] },
  ] },
  { name: "public", children: [{ name: "logo.svg" }, { name: "og.png" }] },
  { name: "package.json" },
  { name: "README.md" },
  { name: "tsconfig.json" },
];

export default function Demo() {
  const [file, setFile] = useState("src/app/page.tsx");
  return (
    <div className="flex w-full flex-col items-center gap-4 p-6">
      <RecursiveFileTree tree={TREE} defaultOpen={["src", "src/app"]} onSelect={setFile} label="Project files" />
      <p className="font-mono text-xs text-muted-foreground">Selected: {file}</p>
    </div>
  );
}
