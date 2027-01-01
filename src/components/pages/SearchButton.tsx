"use client";
import { Search } from "lucide-react";
import { openSearch } from "@/components/shell/SearchPalette";

/** Opens the site search from anywhere on a page. */
export function SearchButton({ className = "btn btn-soft" }: { className?: string }) {
  return (
    <button type="button" onClick={openSearch} className={className}>
      <Search className="size-4 shrink-0" aria-hidden />
      Search
    </button>
  );
}
