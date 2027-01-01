"use client";

import { useState } from "react";
import FileTree from "@/components/ui/file-tree";

export default function Demo() {
  const [picked, setPicked] = useState("Pick a file");
  return (
    <div className="flex w-full flex-col items-center gap-3 px-4">
      <FileTree
        defaultOpen={["src", "src/components"]}
        onSelect={setPicked}
        data={[
          {
            name: "src",
            children: [
              { name: "app", children: [{ name: "layout.tsx" }, { name: "page.tsx" }, { name: "globals.css" }] },
              { name: "components", children: [{ name: "button.tsx" }, { name: "card.tsx" }, { name: "file-tree.tsx" }] },
              { name: "lib", children: [{ name: "utils.ts" }] },
            ],
          },
          { name: "public", children: [{ name: "logo.svg" }, { name: "hero.png" }] },
          { name: "package.json" },
          { name: "README.md" },
        ]}
      />
      <p className="font-mono text-xs text-muted-foreground">{picked}</p>
    </div>
  );
}
