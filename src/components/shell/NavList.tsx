"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Count } from "@/components/Count";
import { MenuDoodle } from "./MenuDoodle";
import { CoffeeIcon, CoffeeLink } from "./CoffeeIcon";
import { DoodlinoFace } from "@/components/doodlino/Doodlino";
import { still } from "@/lib/site";
import { useReducedMotion } from "@/lib/theme";
import type { Category } from "@/lib/data";

type Props = { counts: { components: number; new: number; categories: number }; popular: Category[]; newestSlug?: string; onNavigate?: () => void };

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Doodlino's face peeks out beside the current page. One per list; when the page changes it ducks down, then pops up at the new one. */
function useMarker(activeKey: string) {
  const list = useRef<HTMLUListElement>(null);
  const [y, setY] = useState<number | null>(null);
  const [up, setUp] = useState(false);
  const shown = useRef<number | null>(null);
  useIsoLayoutEffect(() => {
    const el = list.current?.querySelector<HTMLElement>('[aria-current="page"]')?.closest("li");
    const next = el ? el.offsetTop + (el.offsetHeight - PEEK) / 2 : null;
    if (next === shown.current) { if (next !== null) setUp(true); return; }
    const from = shown.current;
    shown.current = next;
    if (from === null) { setY(next); const f = requestAnimationFrame(() => setUp(next !== null)); return () => cancelAnimationFrame(f); }
    setUp(false);
    const t = setTimeout(() => { if (next !== null) { setY(next); setUp(true); } }, 190);
    return () => clearTimeout(t);
  }, [activeKey]);
  const marker = (
    <span aria-hidden className={`nav-peek${up ? " is-up" : ""}`} style={{ translate: `0 ${y ?? 0}px` }}>
      <span className="nav-peek-face"><DoodlinoFace size={PEEK} blink className="block text-ink" /></span>
    </span>
  );
  return { list, marker };
}
const PEEK = 25;

export function NavList({ counts, popular, newestSlug, onNavigate }: Props) {
  const path = (usePathname() || "/").replace(/\/+$/, "") || "/";
  const reduced = useReducedMotion();
  const main = [
    { href: "/", label: "Home", on: path === "/" },
    { href: "/components/", label: "Components", count: counts.components, noun: "components", on: path === "/components" || path.startsWith("/components/") },
    { href: "/new/", label: "New", count: counts.new, noun: "components", on: path === "/new" },
    { href: "/categories/", label: "Categories", count: counts.categories, noun: "categories", on: path === "/categories" },
  ];
  const top = useMarker(path);
  const cats = useMarker(path);

  // The little doodles play one after another in a gentle loop, while the menu is on screen and the tab is open.
  const box = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(-1);
  useEffect(() => {
    if (reduced) { setTurn(-1); return; }
    let timer: ReturnType<typeof setInterval> | undefined;
    let seen = false;
    const tick = () => setTurn((t) => (t + 1) % (popular.length + 1));
    const sync = () => {
      const run = seen && !document.hidden;
      if (run && !timer) { tick(); timer = setInterval(tick, 1700); }
      if (!run && timer) { clearInterval(timer); timer = undefined; setTurn(-1); }
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); });
    if (box.current) io.observe(box.current);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); if (timer) clearInterval(timer); };
  }, [reduced, popular.length]);

  const tile = "grid h-7 w-11 shrink-0 place-items-center overflow-hidden rounded-md shadow-raised";
  return (
    <div ref={box} className="flex min-h-0 flex-1 flex-col">
      <nav aria-label="Main">
        <ul ref={top.list} className="relative space-y-0.5">
          {top.marker}
          {main.map((m) => (
            <li key={m.href}>
              <Link href={m.href} onClick={onNavigate} aria-current={m.on ? "page" : undefined}
                className="flex h-[34px] items-center justify-between rounded-lg pl-5 pr-1 text-[1.25rem] font-[620] tracking-[-0.03em]">
                <span className="flex items-center"><span className="nav-label" data-text={m.label}>{m.label}</span>{m.count !== undefined && <Count n={m.count} noun={m.noun} />}</span>
                {m.label === "New" && newestSlug && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={still(newestSlug)} alt="" width={44} height={28} loading="lazy" decoding="async" className="h-7 w-11 rounded-md object-cover shadow-raised" />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Popular categories" className="-ml-3 mt-6 min-h-0 flex-1 overflow-y-auto pl-3 overscroll-contain [scrollbar-width:none]">
        <h2 className="pl-5 text-[0.8125rem] font-medium text-soft">Popular categories</h2>
        <ul ref={cats.list} className="relative mt-2">
          {cats.marker}
          {popular.map((c, i) => {
            const on = path === `/categories/${c.slug}`;
            return (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}/`} onClick={onNavigate} aria-current={on ? "page" : undefined}
                  className={`flex h-[34px] items-center justify-between rounded-lg pl-5 pr-1 text-[0.9375rem] tracking-[-0.01em] ${on ? "font-semibold" : "font-[520]"}`}>
                  <span className="flex min-w-0 items-center"><span className="nav-label truncate" data-text={c.name}>{c.name}</span><Count n={c.count} /></span>
                  <span className={`${tile} ${on ? "bg-ink text-bg" : "bg-raised text-ink"}`}><MenuDoodle name={c.name} play={turn === i} /></span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link href="/categories/" onClick={onNavigate} className="flex h-[34px] items-center justify-between rounded-lg pl-5 pr-1 text-[0.9375rem] font-[520] tracking-[-0.01em]">
              <span className="nav-label" data-text={`Show all ${counts.categories}`}>Show all {counts.categories}</span>
              <span className={`${tile} bg-raised text-ink`}><MenuDoodle name="+" play={turn === popular.length} /></span>
            </Link>
          </li>
        </ul>
      </nav>

      <CoffeeLink className="mt-3 flex h-8 items-center gap-2 self-start rounded-lg pl-5 pr-2 text-[0.8125rem] font-semibold text-ink">
        <CoffeeIcon size={18} />
        <span>Buy me a coffee<span className="sr-only"> (opens in a new tab)</span></span>
      </CoffeeLink>
      <div className="mt-1 flex gap-3 pb-1 pl-5 text-[0.8125rem] text-soft">
        <Link href="/#how-it-works" onClick={onNavigate} className="hover:text-ink">How it works</Link>
        <Link href="/#questions" onClick={onNavigate} className="hover:text-ink">Questions</Link>
        <Link href="/about/" onClick={onNavigate} className="hover:text-ink">About</Link>
      </div>
    </div>
  );
}
