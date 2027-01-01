"use client";
import { useEffect } from "react";

/** Pauses every animation while the tab is hidden. */
export function Away() {
  useEffect(() => {
    const sync = () => { if (document.hidden) document.documentElement.setAttribute("data-away", ""); else document.documentElement.removeAttribute("data-away"); };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return null;
}
