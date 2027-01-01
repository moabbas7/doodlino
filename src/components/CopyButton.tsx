"use client";
import { useEffect, useRef, useState } from "react";
import { Copy } from "lucide-react";
import { copyText } from "@/lib/copy";
import { showCopied } from "./CopiedToast";

type Props = {
  /** The text, or a function that returns it (it may still be loading). */
  text: string | (() => string | Promise<string>);
  label: string;
  /** What was copied, for the little message: "Prompt", "Code", "Command". */
  what?: string;
  className?: string;
  icon?: boolean;
  onHover?: () => void;
};

/** Copies, then reads "Copied" for 2 seconds. */
export function CopyButton({ text, label, what = "", className = "btn btn-soft", icon = true, onHover }: Props) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const run = async () => {
    const ok = await copyText(typeof text === "function" ? text() : text);
    setState(ok ? "copied" : "failed");
    if (ok) showCopied(what);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };
  return (
    <button type="button" onClick={run} onPointerEnter={onHover} onFocus={onHover} className={className} data-state={state}>
      {icon && (state === "copied" ? <svg className="tick-draw size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path pathLength={1} d="M4 13.5C6.5 15 8 17 9.5 19C12 13 15.5 8.5 20 5" /></svg> : <Copy className="size-4 shrink-0" aria-hidden />)}
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Press Ctrl C" : label}</span>
    </button>
  );
}
