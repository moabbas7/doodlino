import { Logo } from "./Logo";
import { NavList } from "./NavList";
import { popularCategories, totals, newest } from "@/lib/data";

export const navProps = () => ({
  counts: { components: totals.components, new: totals.new, categories: totals.categories },
  popular: popularCategories(14),
  newestSlug: newest()[0]?.slug,
});

/** The floating menu panel. Fixed while the page scrolls; a slide-in menu takes over on phones. */
export function Sidebar() {
  return (
    <aside className="fixed bottom-3 left-3 top-3 z-[55] hidden w-[246px] flex-col rounded-[28px] bg-panel px-3 pb-3 pt-5 lg:flex">
      <Logo className="mb-6 ml-4 self-start" />
      <NavList {...navProps()} />
    </aside>
  );
}
