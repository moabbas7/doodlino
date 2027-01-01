"use client";
import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "doodlino-theme";
const listeners = new Set<() => void>();

const current = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

export function setTheme(t: Theme) {
  document.documentElement.classList.toggle("dark", t === "dark");
  try { localStorage.setItem(KEY, t); } catch {}
  listeners.forEach((l) => l());
  // Tell every open preview frame, so components switch with the site.
  document.querySelectorAll<HTMLIFrameElement>("iframe[data-preview]").forEach((f) => f.contentWindow?.postMessage({ type: "doodlino:theme", theme: t }, "*"));
}
export function useTheme(): Theme {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, current, () => "light");
}
/** Runs before paint, from <head>, so the page never flashes the wrong theme. */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${KEY}");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}})()`;

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}
