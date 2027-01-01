import { LoopPicture } from "@/components/LoopPicture";
import { Count } from "@/components/Count";
import type { Metadata } from "next";
import Link from "next/link";
import { categories, groups, totals } from "@/lib/data";

export const metadata: Metadata = {
  title: "Categories",
  description: `All ${totals.categories} categories of React components on Doodlino, from heroes and pricing tables to shaders and cursor effects.`,
  alternates: { canonical: "/categories/" },
};

export default function Page() {
  return (
    <div className="px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <h1 className="type-title text-[2.1rem] sm:text-[2.75rem]">Categories<Count n={totals.categories} noun="categories" draw /></h1>
      <p className="mt-3 text-[1.0625rem] text-soft">Everything, sorted by what it does.</p>
      <nav aria-label="Jump to a group" className="mt-6 flex flex-wrap gap-2">
        {groups.map((g) => <a key={g.slug} href={`#${g.slug}`} className="chip hover:bg-ink hover:text-bg">{g.name}</a>)}
      </nav>
      {groups.map((g) => (
        <section key={g.slug} id={g.slug} aria-labelledby={`${g.slug}-h`} className="mt-14">
          <h2 id={`${g.slug}-h`} className="type-head text-[1.75rem]">{g.name}<Count n={g.count} noun="categories" /></h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
            {categories.filter((c) => c.group === g.slug).map((c) => (
              <li key={c.slug} className="group relative">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] border border-line bg-stage">
                  <LoopPicture cover={c.cover} loop={c.loop ? c.slug : undefined} own={c.zoom} imgClass="transition-transform duration-300 group-hover:scale-[1.03]" />
                </div>
                <h3 className="mt-3 text-[0.9375rem] font-semibold tracking-[-0.015em]">
                  <Link href={`/categories/${c.slug}/`} className="outline-none after:absolute after:inset-0 after:rounded-[14px] focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ink">{c.name}</Link>
                  <Count n={c.count} />
                </h3>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
