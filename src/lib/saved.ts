"use client";
// Saved components live only in this browser (localStorage). Nothing is sent anywhere.
import { useSyncExternalStore } from "react";

const KEY = "doodlino-saved";
const listeners = new Set<() => void>();
let cache: string[] | null = null;
const EMPTY: string[] = [];

function read(): string[] {
  if (cache) return cache;
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); cache = Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; }
  catch { cache = []; }
  return cache!;
}
function write(next: string[]) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; cb(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

export function useSaved() {
  const saved = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    saved,
    isSaved: (slug: string) => saved.includes(slug),
    toggle: (slug: string) => write(saved.includes(slug) ? saved.filter((s) => s !== slug) : [slug, ...saved]),
    clear: () => write([]),
  };
}
