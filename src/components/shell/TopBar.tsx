"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, X } from "lucide-react";
import { Logo } from "./Logo";
import { NavList } from "./NavList";
import { ThemeToggle } from "./ThemeToggle";
import { CoffeeIcon, CoffeeLink } from "./CoffeeIcon";
import { openSearch } from "./SearchPalette";
import { useSaved } from "@/lib/saved";
import type { Category } from "@/lib/data";

type Nav = { counts: { components: number; new: number; categories: number }; popular: Category[]; newestSlug?: string };

export function TopBar({ nav }: { nav: Nav }) {
  const { saved } = useSaved();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [menu]);

  return (
    <>
      <header className={`sticky top-0 z-50 flex h-14 items-center gap-2 bg-bg/85 px-4 backdrop-blur-xl transition-shadow duration-300 sm:px-6 lg:h-16 lg:px-8 ${scrolled ? "shadow-[0_1px_0_var(--line)]" : ""}`}>
        <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu} aria-controls="slide-menu" className="-ml-2 grid size-10 place-items-center rounded-full hover:bg-panel lg:hidden">
          <Menu className="size-5" aria-hidden />
        </button>
        <Logo className="lg:hidden" />

        <button type="button" onClick={openSearch} aria-keyshortcuts="Control+K /" className="hidden h-10 w-[360px] max-w-[42vw] items-center gap-2.5 rounded-full bg-panel px-4 text-left text-[0.9375rem] text-soft hover:text-ink lg:flex">
          <Search className="size-[17px] shrink-0" aria-hidden />
          <span className="flex-1 truncate">Search {nav.counts.components} components</span>
          <kbd className="font-sans text-xs">Ctrl K</kbd>
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={openSearch} aria-label="Search components" className="grid size-10 place-items-center rounded-full hover:bg-panel lg:hidden">
            <Search className="size-5" aria-hidden />
          </button>
          {/* On the narrowest phones the top bar has no room for it; the menu keeps its "Buy me a coffee" row. */}
          <CoffeeLink label="Buy me a coffee (opens in a new tab)" className="hidden size-10 place-items-center rounded-full text-ink hover:bg-panel min-[430px]:grid"><CoffeeIcon size={21} /></CoffeeLink>
          <ThemeToggle />
          <Link href="/saved/" className="ml-1 inline-flex h-10 items-center gap-2 rounded-full border border-line px-3.5 text-[0.9375rem] font-semibold hover:bg-panel">
            <Heart className="size-4" aria-hidden />
            <span>Saved</span>
            {saved.length > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-main px-1 text-xs font-bold text-main-ink" aria-label={`${saved.length} saved`}>{saved.length}</span>}
          </Link>
        </div>
      </header>

      {/* Slide-in menu for phones and tablets */}
      <div id="slide-menu" className={`fixed inset-0 z-[70] lg:hidden ${menu ? "" : "pointer-events-none"}`} aria-hidden={!menu} inert={!menu}>
        <div onClick={() => setMenu(false)} className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${menu ? "opacity-100" : "opacity-0"}`} />
        <div role="dialog" aria-modal="true" aria-label="Menu" className={`absolute bottom-2 left-2 top-2 flex w-[min(300px,calc(100vw-3.5rem))] flex-col rounded-[28px] bg-panel px-3 pb-3 pt-4 transition-transform duration-300 ease-out ${menu ? "translate-x-0" : "-translate-x-[110%]"}`}>
          <div className="mb-5 ml-4 flex items-center justify-between">
            <Logo />
            <button type="button" onClick={() => setMenu(false)} aria-label="Close menu" className="grid size-10 place-items-center rounded-full hover:bg-raised"><X className="size-5" aria-hidden /></button>
          </div>
          <NavList {...nav} onNavigate={() => setMenu(false)} />
        </div>
      </div>
    </>
  );
}
