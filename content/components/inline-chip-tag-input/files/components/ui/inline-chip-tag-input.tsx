"use client";

import { X } from "lucide-react";
import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface InlineChipTagInputProps {
  /** Controlled list of tags. Leave undefined to let the component manage its own state. */
  value?: string[];
  /** Starting tags when uncontrolled. */
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  label?: string;
  placeholder?: string;
  hint?: string;
  /** Maximum number of tags allowed. */
  max?: number;
  /** Optional suggestions shown below the field as quick-add chips. */
  suggestions?: string[];
  disabled?: boolean;
  className?: string;
}

const SPLIT = /[,\n\t;]+/;

export default function InlineChipTagInput({
  value,
  defaultValue = ["design", "react", "typescript"],
  onChange,
  label = "Topics",
  placeholder = "Add a topic…",
  hint = "Press Enter or comma to add. Backspace removes the last tag.",
  max = 10,
  suggestions = [],
  disabled = false,
  className,
}: InlineChipTagInputProps) {
  const [inner, setInner] = useState<string[]>(defaultValue);
  const tags = value ?? inner;
  const [draft, setDraft] = useState("");
  const [armed, setArmed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const full = tags.length >= max;

  function commit(next: string[]) {
    if (value === undefined) setInner(next);
    onChange?.(next);
  }

  function addMany(raw: string[]) {
    const next = [...tags];
    for (const r of raw) {
      const t = r.trim();
      if (!t || next.length >= max) continue;
      if (next.some((x) => x.toLowerCase() === t.toLowerCase())) continue;
      next.push(t);
    }
    if (next.length !== tags.length) commit(next);
  }

  function removeAt(i: number) {
    commit(tags.filter((_, j) => j !== i));
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      if (!draft.trim()) return;
      e.preventDefault();
      addMany([draft]);
      setDraft("");
      setArmed(false);
    } else if (e.key === "Backspace" && !draft && tags.length) {
      e.preventDefault();
      if (armed) {
        removeAt(tags.length - 1);
        setArmed(false);
      } else setArmed(true);
    } else if (e.key === "ArrowLeft" && !draft && tags.length) {
      e.preventDefault();
      chipRefs.current[tags.length - 1]?.focus();
    } else if (e.key === "Escape") {
      setArmed(false);
    } else setArmed(false);
  }

  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text");
    if (!SPLIT.test(text)) return;
    e.preventDefault();
    addMany(text.split(SPLIT));
    setDraft("");
  }

  function onChipKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      removeAt(i);
      const target = Math.min(i, tags.length - 2);
      requestAnimationFrame(() => (target >= 0 ? chipRefs.current[target]?.focus() : inputRef.current?.focus()));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      chipRefs.current[Math.max(0, i - 1)]?.focus();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (i === tags.length - 1) inputRef.current?.focus();
      else chipRefs.current[i + 1]?.focus();
    }
  }

  const remaining = suggestions.filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()));

  return (
    <div className={cn("w-full max-w-md", className)}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <span className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
          {tags.length}/{max}
        </span>
      </div>
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "flex min-h-11 w-full cursor-text flex-wrap items-center gap-1.5 rounded-xl border border-input bg-background px-2 py-1.5 shadow-xs transition-[border-color,box-shadow]",
          "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <ul className="contents" aria-label={`Selected ${label.toLowerCase()}`}>
          {tags.map((tag, i) => {
            const isArmed = armed && i === tags.length - 1;
            return (
              <li key={tag} className="contents">
                <span
                  className={cn(
                    "inline-flex h-7 items-center gap-1 rounded-md border bg-muted pr-1 pl-2 text-xs font-medium text-foreground transition-colors",
                    isArmed ? "border-destructive/60 bg-destructive/10 text-destructive" : "border-border",
                  )}
                >
                  {tag}
                  <button
                    ref={(el) => {
                      chipRefs.current[i] = el;
                    }}
                    type="button"
                    disabled={disabled}
                    aria-label={`Remove ${tag}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeAt(i);
                      inputRef.current?.focus();
                    }}
                    onKeyDown={(e) => onChipKey(e, i)}
                    className="inline-flex size-5 items-center justify-center rounded text-muted-foreground transition-colors outline-none hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
        <input
          ref={inputRef}
          id={id}
          value={draft}
          disabled={disabled || full}
          onChange={(e) => {
            setDraft(e.target.value);
            setArmed(false);
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => {
            if (draft.trim()) addMany([draft]);
            setDraft("");
            setArmed(false);
          }}
          placeholder={full ? "Limit reached" : tags.length ? "" : placeholder}
          aria-describedby={`${id}-hint`}
          className="h-7 min-w-24 flex-1 bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </div>
      <p id={`${id}-hint`} className="mt-2 text-xs text-muted-foreground">
        {hint}
      </p>
      {remaining.length > 0 && !full && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-muted-foreground">Suggested:</span>
          {remaining.map((s) => (
            <button
              key={s}
              type="button"
              disabled={disabled}
              onClick={() => addMany([s])}
              className="h-6 rounded-full border border-dashed border-border px-2.5 text-xs text-muted-foreground transition-colors outline-none hover:border-foreground/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
