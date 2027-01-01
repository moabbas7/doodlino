import { Count } from "@/components/Count";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CardGrid, ComponentCard } from "@/components/cards/ComponentCard";
import { categories, inCategory, newest } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return categories.map((c) => ({ slug: c.slug })); }

const find = (slug: string) => categories.find((c) => c.slug === slug);
const line = (name: string, n: number) => `${n} animated ${name.toLowerCase()} ${n === 1 ? "component" : "components"} for React and Tailwind CSS. Hover one to watch it move, then copy the code or the prompt.`;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = find((await params).slug);
  if (!c) return {};
  return {
    title: `${c.name}: ${c.count} free React ${c.count === 1 ? "component" : "components"}`,
    description: line(c.name, c.count),
    alternates: { canonical: `/categories/${c.slug}/` },
    openGraph: { title: `${c.name} on Doodlino`, description: line(c.name, c.count), images: [{ url: `${SITE_URL}/og/${c.cover}.jpg`, width: 1200, height: 630 }] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const c = find((await params).slug);
  if (!c) notFound();
  const items = newest(inCategory(c.slug));
  return (
    <div className="px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pt-7">
      <Breadcrumb trail={[{ label: "Categories", href: "/categories/" }, { label: c.name }]} />
      <h1 className="type-title mt-5 text-[2rem] sm:text-[2.5rem]">{c.name}<Count n={c.count} draw /></h1>
      <p className="mt-3 max-w-2xl text-[1.0625rem] text-soft">{line(c.name, c.count)}</p>
      <h2 className="sr-only">Components</h2>
      <div className="mt-8"><CardGrid>{items.map((i, n) => <ComponentCard key={i.slug} item={i} eager={n < 3} showCategory={false} />)}</CardGrid></div>
    </div>
  );
}
