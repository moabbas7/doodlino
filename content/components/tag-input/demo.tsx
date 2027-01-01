"use client";

import { useState } from "react";
import TagInput from "@/components/ui/tag-input";

export default function Demo() {
  const [tags, setTags] = useState(["react", "tailwind"]);
  return (
    <div className="w-full px-4">
      <TagInput
        className="mx-auto"
        label="Topics"
        value={tags}
        onChange={setTags}
        max={6}
        suggestions={["typescript", "nextjs", "animation", "design", "accessibility", "shadcn", "motion"]}
      />
    </div>
  );
}
