"use client";
import { Heart } from "lucide-react";
import { useSaved } from "@/lib/saved";

export function SaveButton({ slug, name, className = "btn btn-soft", compact = false }: { slug: string; name: string; className?: string; compact?: boolean }) {
  const { isSaved, toggle } = useSaved();
  const on = isSaved(slug);
  return (
    <button type="button" onClick={() => toggle(slug)} aria-pressed={on} aria-label={on ? `Remove ${name} from Saved` : `Save ${name}`} className={className}>
      <Heart className={`size-4 shrink-0 ${on ? "fill-current" : ""}`} aria-hidden />
      {!compact && <span>{on ? "Saved" : "Save"}</span>}
    </button>
  );
}
