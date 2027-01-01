"use client";

import TokenizedCodePanel from "@/components/ui/tokenized-code-panel";

const BUTTON = `import { useState } from "react";
import { Loader2 } from "lucide-react";

interface SaveButtonProps {
  onSave: () => Promise<void>;
  label?: string;
}

// Disables itself while the save request is in flight.
export function SaveButton({ onSave, label = "Save changes" }: SaveButtonProps) {
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    try {
      await onSave();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className="btn-primary" disabled={busy} onClick={handleClick}>
      {busy ? <Loader2 className="animate-spin" /> : label}
    </button>
  );
}`;

const INSTALL = `# Add the dependencies
pnpm add lucide-react clsx tailwind-merge

# Start the dev server on port 4000
PORT=4000 pnpm run dev --turbo`;

const STYLES = `.btn-primary {
  display: inline-flex;
  padding: 0.5rem 1rem;
  border-radius: 10px;
  transition: opacity 150ms ease;
}

@media (prefers-reduced-motion: reduce) {
  .btn-primary { transition: none; }
}`;

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-2xl p-4 sm:p-8">
      <TokenizedCodePanel
        highlightLines={[14, 15, 16]}
        files={[
          { filename: "save-button.tsx", language: "tsx", code: BUTTON },
          { filename: "terminal", language: "bash", code: INSTALL },
          { filename: "button.css", language: "css", code: STYLES },
        ]}
      />
    </div>
  );
}
