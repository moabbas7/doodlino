import { Count } from "@/components/Count";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { Logo } from "./Logo";
import { popularCategories, totals } from "@/lib/data";

export function Footer() {
  const popular = popularCategories(8);
  const link = "text-[0.9375rem] text-soft hover:text-ink";
  return (
    <footer className="later mt-24 border-t border-line px-4 pb-10 pt-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1.4fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-[0.9375rem] leading-relaxed text-soft">
            {totals.components} animated React components. Watch them move, copy the code, or paste one prompt into your AI editor. Free, no account.
          </p>
        </div>
        <nav aria-label="Library">
          <h2 className="text-[0.9375rem] font-semibold">Library</h2>
          <ul className="mt-4 space-y-2.5">
            <li><Link className={link} href="/components/">All components</Link></li>
            <li><Link className={link} href="/new/">New components</Link></li>
            <li><Link className={link} href="/categories/">Categories</Link></li>
            <li><Link className={link} href="/saved/">Saved</Link></li>
            <li><Link className={link} href="/#how-it-works">How it works</Link></li>
            <li><Link className={link} href="/guide/">Setup guide</Link></li>
            <li><Link className={link} href="/#questions">Questions</Link></li>
            <li><Link className={link} href="/about/">About</Link></li>
          </ul>
        </nav>
        <nav aria-label="Popular categories">
          <h2 className="text-[0.9375rem] font-semibold">Popular categories</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
            {popular.map((c) => (
              <li key={c.slug}><Link className={link} href={`/categories/${c.slug}/`}>{c.name}<Count n={c.count} /></Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[0.8125rem] text-soft">
        <p>&copy; {new Date().getFullYear()} Doodlino. Free to use.</p>
        <a href="#top" className="inline-flex h-8 items-center gap-1.5 rounded-full bg-panel px-3 font-semibold text-ink">Back to top <ArrowUp className="size-3.5" aria-hidden /></a>
      </div>
    </footer>
  );
}
