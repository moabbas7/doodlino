"use client";
import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const root = document.documentElement;
        root.style.setProperty("--spread-x", `${r.left + r.width / 2}px`);
        root.style.setProperty("--spread-y", `${r.top + r.height / 2}px`);
        const start = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
        if (start && !matchMedia("(prefers-reduced-motion: reduce)").matches) start.call(document, () => setTheme(next));
        else setTheme(next);
      }} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}
      className="grid size-10 place-items-center rounded-full text-ink hover:bg-panel">
      {theme === "dark" ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
    </button>
  );
}
