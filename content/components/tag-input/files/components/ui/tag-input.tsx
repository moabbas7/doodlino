"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function TagInput({
  value,
  onChange,
  suggestions = [],
  placeholder = "Add a tag…",
  max = 10,
  label = "Tags",
  className,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  max?: number;
  label?: string;
  className?: string;
}) {
  const [draft, setDraft] = useState("");
  const id = useId();
  const matches = draft
    ? suggestions.filter((s) => s.toLowerCase().includes(draft.toLowerCase()) && !value.includes(s)).slice(0, 5)
    : [];

  function add(raw: string) {
    const t = raw.trim().replace(/,$/, "").trim();
    if (!t || value.includes(t) || value.length >= max) return;
    onChange([...value, t]);
    setDraft("");
  }

  return (
    <div className={cn("relative w-full max-w-md", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}{" "}
        <span className="font-normal text-muted-foreground">
          ({value.length}/{max})
        </span>
      </label>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border bg-background p-1.5 focus-within:ring-4 focus-within:ring-ring/15">
        {value.map((t) => (
          <span key={t} className="inline-flex h-7 animate-in zoom-in-90 items-center gap-1 rounded-lg bg-muted pr-1 pl-2.5 text-sm duration-150">
            {t}
            <button
              type="button"
              aria-label={`Remove ${t}`}
              onClick={() => onChange(value.filter((x) => x !== t))}
              className="inline-flex size-5 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          disabled={value.length >= max}
          onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(matches[0] ?? draft);
            }
            if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
          }}
          placeholder={value.length >= max ? "Limit reached" : placeholder}
          className="h-7 min-w-24 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      {matches.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full animate-in fade-in rounded-xl border bg-popover p-1 shadow-lg">
          {matches.map((m) => (
            <li key={m}>
              <button type="button" onClick={() => add(m)} className="w-full rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-accent">
                {m}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-1.5 text-xs text-muted-foreground">Press Enter or comma to add, Backspace to remove.</p>
    </div>
  );
}

export default TagInput;
