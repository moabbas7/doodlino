"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/utils";

export interface KeycapButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The key that presses it from anywhere on the page: "n", "Enter", "mod+s". `mod` is Cmd or Ctrl. */
  shortcut?: string;
  tone?: "plain" | "dark" | "accent";
  size?: "sm" | "md" | "lg";
  /** Colour of the accent tone. */
  accent?: string;
  loading?: boolean;
  icon?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

const SIZE = {
  sm: "h-9 gap-2 rounded-[10px] px-3 text-sm [--deep:4px]",
  md: "h-12 gap-2.5 rounded-[13px] px-4 text-[15px] [--deep:6px]",
  lg: "h-15 gap-3 rounded-[16px] px-6 text-lg [--deep:8px]",
};
const TONE = {
  plain: "[--cap:#fcfcfd] [--edge:#c9c9d1] [--ink:#1b1b1f] dark:[--cap:#3a3a42] dark:[--edge:#1d1d22] dark:[--ink:#f4f4f6]",
  dark: "[--cap:#33333b] [--edge:#131317] [--ink:#ffffff] dark:[--cap:#f1f1f4] dark:[--edge:#a9a9b4] dark:[--ink:#1b1b1f]",
  accent: "[--cap:var(--accent-cap)] [--edge:color-mix(in_oklab,var(--accent-cap),black_38%)] [--ink:#ffffff]",
};
const LEGEND: Record<string, string> = { enter: "Enter", escape: "Esc", " ": "Space", space: "Space", arrowup: "↑", arrowdown: "↓", arrowleft: "←", arrowright: "→", shift: "Shift", alt: "Alt" };
const typing = (el: Element | null) => !!el?.closest("input,textarea,select,[contenteditable=true]");

/**
 * A button that is a key. It has travel, it goes down for as long as you hold it, and pressing the
 * real key on the keyboard pushes it down too.
 */
export default function KeycapButton({ shortcut, tone = "plain", size = "md", accent = "#e5532d", loading = false, icon, disabled, children, className, style, ref, ...rest }: KeycapButtonProps) {
  const own = useRef<HTMLButtonElement>(null);
  const [down, setDown] = useState(false);
  const [mac, setMac] = useState(false);
  const off = disabled || loading;
  const parts = shortcut?.toLowerCase().split("+") ?? [];
  const key = parts.at(-1);
  const mod = parts.includes("mod"), shift = parts.includes("shift");

  useEffect(() => {
    if (!key || off) return;
    const press = (e: KeyboardEvent) => {
      const same = e.key.toLowerCase() === (key === "space" ? " " : key);
      if (!same || mod !== (e.metaKey || e.ctrlKey) || (shift && !e.shiftKey) || e.altKey) return;
      // Letters belong to the text field somebody is writing in; so does Enter on another button.
      if ((!mod && typing(document.activeElement)) || (key === "enter" && document.activeElement?.matches("a,button"))) return;
      e.preventDefault();
      setMac(e.metaKey);
      setDown(true);
      if (!e.repeat) own.current?.click();
    };
    const release = () => setDown(false);
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", release);
    };
  }, [key, mod, shift, off]);

  return (
    <button
      type="button"
      {...rest}
      ref={(el) => {
        own.current = el;
        if (typeof ref === "function") return ref(el);
        if (ref) ref.current = el;
      }}
      disabled={off}
      aria-busy={loading || undefined}
      aria-keyshortcuts={shortcut?.replace("mod", "Control").replace(/(^|\+)([a-z])/g, (_, a, b) => a + b.toUpperCase())}
      data-down={down || undefined}
      style={{ "--accent-cap": accent, ...style } as CSSProperties}
      className={cn(
        "relative inline-flex select-none items-center justify-center whitespace-nowrap border-t border-white/50 bg-[var(--cap)] font-semibold text-[var(--ink)] outline-none dark:border-white/15",
        "mb-[var(--deep)] shadow-[inset_0_-10px_14px_-12px_rgb(0_0_0/0.28),0_var(--deep)_0_var(--edge),0_calc(var(--deep)+5px)_12px_rgb(0_0_0/0.2)] transition-[transform,box-shadow] duration-100",
        "active:translate-y-[calc(var(--deep)-1px)] active:shadow-[inset_0_-10px_14px_-12px_rgb(0_0_0/0.28),0_1px_0_var(--edge),0_2px_4px_rgb(0_0_0/0.25)] data-[down]:translate-y-[calc(var(--deep)-1px)] data-[down]:shadow-[inset_0_-10px_14px_-12px_rgb(0_0_0/0.28),0_1px_0_var(--edge),0_2px_4px_rgb(0_0_0/0.25)]",
        "focus-visible:outline-3 focus-visible:outline-offset-[calc(var(--deep)+1px)] focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none",
        SIZE[size],
        TONE[tone],
        className,
      )}
    >
      {loading ? <span aria-hidden="true" className="size-[1.1em] animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-pulse" /> : icon}
      {children}
      {shortcut && (
        <kbd aria-hidden="true" className="ml-0.5 inline-grid h-[1.75em] min-w-[1.75em] place-items-center rounded-[0.45em] bg-[color-mix(in_oklab,var(--ink)_11%,transparent)] px-[0.45em] font-sans text-[0.78em] font-medium">
          {parts.map((p) => (p === "mod" ? (mac ? "⌘" : "Ctrl") : (LEGEND[p] ?? p.toUpperCase()))).join(" ")}
        </kbd>
      )}
    </button>
  );
}
