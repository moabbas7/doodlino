"use client";
import { useEffect, useRef } from "react";

/** A grid whose children rise in, one after another, as they scroll into view. Children already on screen at load stay put. */
export function Rise({ className, children }: { className?: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watched = new WeakSet<Element>();
    let first = true;
    const io = new IntersectionObserver((entries) => {
      let n = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const t = e.target as HTMLElement;
        if (first) t.classList.add("was-in"); else t.style.setProperty("--rise-delay", `${Math.min(n++, 5) * 70}ms`);
        t.classList.add("is-in");
        io.unobserve(t);
      }
      first = false;
    }, { rootMargin: "0px 0px -6% 0px" });
    const add = () => { for (const c of el.children) if (!watched.has(c)) { watched.add(c); io.observe(c); } };
    add();
    el.classList.add("rise-ready");
    const mo = new MutationObserver(add);
    mo.observe(el, { childList: true });
    return () => { io.disconnect(); mo.disconnect(); el.classList.remove("rise-ready"); };
  }, []);
  return <div ref={box} className={className}>{children}</div>;
}
